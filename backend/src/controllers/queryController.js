import QueryMessage from '../models/QueryMessage.js';
import {
  sendQueryConfirmationEmail,
  sendQueryReplyEmail,
  sendAdminAlertEmail,
} from '../services/emailService.js';

// 1. Submit Query (Public Endpoint)
export const submitQuery = async (req, res) => {
  try {
    const { name, email, phone, telegram, subject, marketInterest, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone number, and query message are required.',
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const query = await QueryMessage.create({
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      telegram: telegram ? telegram.trim() : '',
      subject: subject || 'General Query',
      marketInterest: marketInterest || 'Crypto & Commodities',
      message: message.trim(),
      status: 'New',
    });

    // Non-blocking automated email notifications via dedicated application mailer
    sendQueryConfirmationEmail({
      to: cleanEmail,
      name: name.trim(),
      subject: subject || 'General Query',
    }).catch(err => console.error('[Email Service] Error sending query confirmation email:', err.message));

    sendAdminAlertEmail({
      alertType: 'New Desk Inquiry',
      title: `Query from ${name}: ${subject || 'General Inbound Consultation'}`,
      detailsHtml: `
        <div style="font-size: 14px; color: #f1f5f9; line-height: 1.8;">
          <p style="margin: 0 0 8px 0;"><strong>Name:</strong> ${name}</p>
          <p style="margin: 0 0 8px 0;"><strong>Email:</strong> ${cleanEmail}</p>
          <p style="margin: 0 0 8px 0;"><strong>Phone:</strong> ${phone}</p>
          ${telegram ? `<p style="margin: 0 0 8px 0;"><strong>Telegram:</strong> ${telegram}</p>` : ''}
          <p style="margin: 0 0 8px 0;"><strong>Market Focus:</strong> ${marketInterest || 'Crypto & Commodities'}</p>
          <p style="margin: 0 0 8px 0;"><strong>Subject:</strong> ${subject || 'General Query'}</p>
          <div style="margin-top: 12px; padding: 12px; background-color: #0d131f; border-left: 3px solid #10b981; border-radius: 4px;">
            <p style="margin: 0; font-size: 13px; color: #cbd5e1;">"${message}"</p>
          </div>
        </div>
      `,
    }).catch(err => console.error('[Email Service] Error sending admin query alert:', err.message));

    res.status(201).json({
      success: true,
      message: 'Your query has been submitted successfully! Our desk team will connect with you via WhatsApp or Email within 2 hours.',
      data: query,
    });
  } catch (err) {
    console.error('Error submitting query:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to submit query. Please try again or email risingroots.desk@gmail.com.',
    });
  }
};

// 2. Get All Queries (Admin Protected)
export const getAllQueries = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } },
      ];
    }

    const queries = await QueryMessage.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: queries.length,
      data: queries,
    });
  } catch (err) {
    console.error('Error fetching queries:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch user queries.' });
  }
};

// 3. Update Query Status / Add Notes (Admin Protected)
export const updateQueryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const query = await QueryMessage.findById(id);
    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found.' });
    }

    if (status) query.status = status;
    if (adminNotes !== undefined) query.adminNotes = adminNotes;

    await query.save();

    res.json({
      success: true,
      message: 'Query updated successfully.',
      data: query,
    });
  } catch (err) {
    console.error('Error updating query:', err);
    res.status(500).json({ success: false, message: 'Failed to update query.' });
  }
};

// 4. Send Email Reply to Query Sender (Admin Protected)
export const replyToQuery = async (req, res) => {
  try {
    const { id } = req.params;
    const { replyMessage, status = 'Contacted' } = req.body;

    if (!replyMessage || !replyMessage.trim()) {
      return res.status(400).json({ success: false, message: 'Reply message cannot be empty.' });
    }

    const query = await QueryMessage.findById(id);
    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found.' });
    }

    const emailResult = await sendQueryReplyEmail({
      to: query.email,
      name: query.name,
      subject: query.subject,
      originalMessage: query.message,
      replyMessage: replyMessage.trim(),
    });

    if (!emailResult?.success) {
      return res.status(502).json({
        success: false,
        message: emailResult?.error || 'Failed to dispatch email reply. Check email service logs.',
      });
    }

    const validStatuses = ['New', 'Contacted', 'Resolved'];
    query.status = validStatuses.includes(status) ? status : 'Contacted';

    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const replyLog = `[Replied via Email on ${timestamp}]: ${replyMessage.trim()}`;
    query.adminNotes = query.adminNotes ? `${query.adminNotes}\n\n${replyLog}` : replyLog;

    await query.save();

    res.json({
      success: true,
      message: `Reply emailed to ${query.email} successfully.`,
      data: query,
    });
  } catch (err) {
    console.error('Error replying to query:', err);
    res.status(500).json({ success: false, message: 'Failed to send reply.' });
  }
};

// 5. Delete Query (Admin Protected)
export const deleteQuery = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await QueryMessage.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Query not found.' });
    }
    res.json({ success: true, message: 'Query deleted successfully.' });
  } catch (err) {
    console.error('Error deleting query:', err);
    res.status(500).json({ success: false, message: 'Failed to delete query.' });
  }
};
