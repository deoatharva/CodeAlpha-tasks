const nodemailer = require('nodemailer');

exports.sendInvoiceEmail = async (userEmail, order, pdfAttachmentPath) => {
  const isDummyHost = process.env.EMAIL_HOST === 'smtp.mailtrap.io' && process.env.EMAIL_USER === 'mock_user';

  if (isDummyHost || !process.env.EMAIL_HOST || !process.env.EMAIL_USER) {
    console.log(`[Email Simulation] Sending invoice to ${userEmail} for Order #${order.orderId}. PDF saved at ${pdfAttachmentPath}`);
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@umbrellahub.com',
      to: userEmail,
      subject: `UmbrellaHub Order Confirmation #${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0b192c;">Thank you for your order!</h2>
          <p>Hi there,</p>
          <p>We are excited to let you know that we have received your order <strong>#${order.orderId}</strong>.</p>
          <p>Your payment method <strong>${order.paymentMethod.toUpperCase()}</strong> has been processed successfully. Your items will be dispatched shortly.</p>
          <p><strong>Order Summary:</strong></p>
          <ul>
            ${order.items.map(item => `<li>${item.name} x ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`).join('')}
          </ul>
          <p><strong>Total Paid: $${order.total.toFixed(2)}</strong></p>
          <p>We have attached your official PDF invoice to this email.</p>
          <p>Best regards,<br/>The UmbrellaHub Team</p>
        </div>
      `,
      attachments: [
        {
          filename: `invoice-${order.orderId}.pdf`,
          path: pdfAttachmentPath
        }
      ]
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Invoice email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send invoice email:', error.message);
    // Do not crash checkout if email fails, return false
    return false;
  }
};
