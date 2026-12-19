import User from '../models/User.js';
import Member from '../models/Member.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import {
  sendWelcomeEmail,
  sendAdminAlertEmail,
  sendPasswordResetOtpEmail,
} from '../services/emailService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'rising_roots_secret_key_2026';

export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      city,
      state,
      tradingExperience,
      idType,
      idNumber,
      idDocumentUrl,
      idDocumentBackUrl,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    
    // Security enforcement: ONLY the dedicated admin email can ever have 'admin' privileges
    const dedicatedAdminEmail = (process.env.ADMIN_EMAIL || 'admin@risingroots.com').toLowerCase().trim();
    const userRole = cleanEmail === dedicatedAdminEmail ? 'admin' : 'user';

    const kycState = (idNumber || idDocumentUrl) ? 'Pending' : 'Not Submitted';

    const newUser = await User.create({
      name,
      email: cleanEmail,
      passwordHash,
      role: userRole,
      phone: phone || '',
      city: city || '',
      state: state || '',
      tradingExperience: tradingExperience || 'Intermediate',
      idType: idType || 'PAN Card',
      idNumber: (idNumber || '').toUpperCase().trim(),
      idDocumentUrl: idDocumentUrl || '',
      idDocumentBackUrl: idDocumentBackUrl || '',
      kycStatus: kycState,
      kycSubmittedAt: new Date(),
    });

    // Always create a Member record for any user role
    if (userRole === 'user') {
      const checkMember = await Member.findOne({ email: cleanEmail });
      if (!checkMember) {
        await Member.create({
          name,
          email: cleanEmail,
          phone: phone || '',
          city: city || '',
          state: state || '',
          tradingExperience: tradingExperience || 'Intermediate',
          plan: 'Free Tier',
          status: 'Free',
          expiresAt: null,
          idType: idType || 'PAN Card',
          idNumber: (idNumber || '').toUpperCase().trim(),
          idDocumentUrl: idDocumentUrl || '',
          idDocumentBackUrl: idDocumentBackUrl || '',
          kycStatus: kycState,
          kycSubmittedAt: new Date(),
          joinedDate: new Date(),
        });
      }
    }

    const payload = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      city: newUser.city,
      idType: newUser.idType,
      idNumber: newUser.idNumber,
      kycStatus: newUser.kycStatus,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    // Non-blocking automated email notifications via dedicated application mailer
    sendWelcomeEmail({
      to: newUser.email,
      name: newUser.name,
      idType: newUser.idType,
      idNumber: newUser.idNumber,
      role: newUser.role,
    }).catch(err => console.error('[Email Service] Error sending welcome email:', err.message));

    sendAdminAlertEmail({
      alertType: 'New User Registration',
      title: `New Trader Registered: ${newUser.name}`,
      detailsHtml: `
        <div style="font-size: 14px; color: #f1f5f9; line-height: 1.8;">
          <p style="margin: 0 0 8px 0;"><strong>Name:</strong> ${newUser.name}</p>
          <p style="margin: 0 0 8px 0;"><strong>Email:</strong> ${newUser.email}</p>
          <p style="margin: 0 0 8px 0;"><strong>Phone:</strong> ${newUser.phone || 'N/A'}</p>
          <p style="margin: 0 0 8px 0;"><strong>City / State:</strong> ${[newUser.city, newUser.state].filter(Boolean).join(', ') || 'N/A'}</p>
          <p style="margin: 0 0 8px 0;"><strong>KYC Document:</strong> ${newUser.idType} (${newUser.idNumber || 'Pending upload'})</p>
          <p style="margin: 0;"><strong>KYC Status:</strong> <span style="color: #f59e0b; font-weight: 700;">${newUser.kycStatus}</span></p>
        </div>
      `,
    }).catch(err => console.error('[Email Service] Error sending admin registration alert:', err.message));

    res.status(201).json({ success: true, token, user: payload });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Security enforcement: only the dedicated ADMIN_EMAIL may carry the admin role
    const dedicatedAdminEmail = (process.env.ADMIN_EMAIL || 'admin@risingroots.com').toLowerCase().trim();
    const effectiveRole = cleanEmail === dedicatedAdminEmail ? 'admin' : 'user';
    if (user.role !== effectiveRole) {
      user.role = effectiveRole;
      await user.save();
    }

    // Ensure member record exists for any user with role 'user'
    if (user.role === 'user') {
      const checkMember = await Member.findOne({ email: user.email.toLowerCase() });
      if (!checkMember) {
        await Member.create({
          name: user.name,
          email: user.email.toLowerCase(),
          plan: 'Free Tier',
          status: 'Free',
          expiresAt: null,
          joinedDate: new Date(),
        });
      }
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      city: user.city || '',
      idType: user.idType || 'PAN Card',
      idNumber: user.idNumber || '',
      kycStatus: user.kycStatus || 'Not Submitted',
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({ success: true, token, user: payload });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitKyc = async (req, res) => {
  try {
    const { idType, idNumber, idDocumentUrl, idDocumentBackUrl } = req.body;
    const userEmail = (req.user?.email || '').toLowerCase().trim();

    if (!userEmail) {
      return res.status(401).json({ success: false, message: 'Authentication required to submit KYC.' });
    }
    if (!idNumber) {
      return res.status(400).json({ success: false, message: 'Government ID number is required.' });
    }

    const updateData = {
      idType: idType || 'PAN Card',
      idNumber: (idNumber || '').toUpperCase().trim(),
      idDocumentUrl: idDocumentUrl || '',
      idDocumentBackUrl: idDocumentBackUrl || '',
      kycStatus: 'Pending',
      kycSubmittedAt: new Date(),
      kycRejectionReason: '',
    };

    const user = await User.findOneAndUpdate({ email: userEmail }, updateData, { new: true });
    await Member.findOneAndUpdate({ email: userEmail }, updateData);

    sendAdminAlertEmail({
      alertType: 'KYC Resubmission',
      title: `KYC Document Submitted: ${user?.name || userEmail}`,
      detailsHtml: `
        <div style="font-size: 14px; color: #f1f5f9; line-height: 1.8;">
          <p style="margin: 0 0 8px 0;"><strong>Trader:</strong> ${user?.name || 'Member'}</p>
          <p style="margin: 0 0 8px 0;"><strong>Email:</strong> ${userEmail}</p>
          <p style="margin: 0 0 8px 0;"><strong>Document Type:</strong> ${updateData.idType}</p>
          <p style="margin: 0;"><strong>ID Number:</strong> ${updateData.idNumber}</p>
        </div>
      `,
    }).catch((err) => console.error('[Email Service] Error sending KYC submission alert:', err.message));

    res.json({
      success: true,
      message: 'Government ID proof submitted successfully. Pending compliance verification.',
      user: {
        id: user ? user.id : undefined,
        name: user ? user.name : '',
        email: userEmail,
        kycStatus: 'Pending',
        idType: updateData.idType,
        idNumber: updateData.idNumber,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, city } = req.body;
    const cleanName = typeof name === 'string' ? name.trim() : '';

    if (!cleanName) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }

    const updateFields = {
      name: cleanName,
      phone: typeof phone === 'string' ? phone.trim() : '',
      city: typeof city === 'string' ? city.trim() : '',
    };

    const user = await User.findByIdAndUpdate(req.user.id, updateFields, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Member.findOneAndUpdate({ email: user.email.toLowerCase().trim() }, updateFields);

    res.json({
      success: true,
      message: 'Profile details updated successfully.',
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = bcrypt.genSaltSync(10);
    user.passwordHash = bcrypt.hashSync(newPassword, salt);
    await user.save();

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp).trim()).digest('hex');

export const forgotPassword = async (req, res) => {
  try {
    const cleanEmail = (req.body?.email || '').toLowerCase().trim();
    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: 'Registered email address is required.' });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (user) {
      const otp = String(crypto.randomInt(100000, 1000000));
      user.resetOtpHash = hashOtp(otp);
      user.resetOtpExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      await sendPasswordResetOtpEmail({
        to: cleanEmail,
        name: user.name,
        otp,
      }).catch((err) => console.error('[Email Service] Error sending password reset OTP:', err.message));
    }

    res.json({
      success: true,
      message: 'If an account exists for that email, a 6-digit reset code has been dispatched.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const cleanEmail = (req.body?.email || '').toLowerCase().trim();
    const otp = String(req.body?.otp || '').trim();
    const newPassword = req.body?.newPassword || '';

    if (!cleanEmail || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, reset code, and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || !user.resetOtpHash || !user.resetOtpExpires || user.resetOtpExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code. Please request a new one.' });
    }

    const candidateHash = Buffer.from(hashOtp(otp), 'hex');
    const storedHash = Buffer.from(user.resetOtpHash, 'hex');
    if (candidateHash.length !== storedHash.length || !crypto.timingSafeEqual(candidateHash, storedHash)) {
      return res.status(400).json({ success: false, message: 'Incorrect reset code. Please check your email.' });
    }

    const salt = bcrypt.genSaltSync(10);
    user.passwordHash = bcrypt.hashSync(newPassword, salt);
    user.resetOtpHash = '';
    user.resetOtpExpires = null;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successful! You can now sign in with your new password.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
