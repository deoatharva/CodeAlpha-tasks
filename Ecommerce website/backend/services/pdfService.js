const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const invoicesDir = path.join(__dirname, '..', 'public', 'invoices');
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}

exports.generateInvoicePdf = (order) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const filename = `invoice-${order.orderId}.pdf`;
      const filePath = path.join(invoicesDir, filename);
      const stream = fs.createWriteStream(filePath);
      
      doc.pipe(stream);

      // --- Header Design ---
      doc.fillColor('#0b192c').fontSize(22).text('UmbrellaHub', 50, 50, { bold: true });
      doc.fillColor('#64748b').fontSize(10).text('Premium Umbrella & Rain Protection', 50, 75);
      
      // Invoice Label
      doc.fillColor('#0f172a').fontSize(16).text('INVOICE', 400, 50, { align: 'right' });
      doc.fillColor('#64748b').fontSize(10).text(`Order ID: #${order.orderId}`, 400, 70, { align: 'right' });
      doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 400, 85, { align: 'right' });

      // Horizontal separator
      doc.moveTo(50, 110).lineTo(545, 110).strokeColor('#cbd5e1').strokeWidth(1).stroke();

      // --- Addresses Block ---
      doc.fillColor('#0f172a').fontSize(12).text('Billed To:', 50, 130, { underline: true });
      doc.fillColor('#334155').fontSize(10)
         .text(`User ID: ${order.userId}`)
         .text(order.shippingAddress.street)
         .text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zip}`)
         .text(order.shippingAddress.country);

      // Payment Details
      doc.fillColor('#0f172a').fontSize(12).text('Payment Information:', 300, 130, { underline: true });
      doc.fillColor('#334155').fontSize(10)
         .text(`Method: ${order.paymentMethod.toUpperCase()}`)
         .text(`Status: ${order.paymentStatus.toUpperCase()}`)
         .text(`Order Status: ${order.orderStatus.toUpperCase()}`);

      doc.moveTo(50, 200).lineTo(545, 200).strokeColor('#e2e8f0').strokeWidth(1).stroke();

      // --- Table Headers ---
      doc.fillColor('#0f172a').fontSize(11);
      doc.text('Item Description', 50, 220);
      doc.text('Price', 320, 220, { width: 60, align: 'right' });
      doc.text('Qty', 390, 220, { width: 40, align: 'right' });
      doc.text('Total', 460, 220, { width: 85, align: 'right' });

      doc.moveTo(50, 235).lineTo(545, 235).strokeColor('#94a3b8').strokeWidth(1.5).stroke();

      // --- Table Rows ---
      let y = 245;
      (order.items || []).forEach(item => {
        doc.fillColor('#334155').fontSize(10);
        doc.text(item.name, 50, y, { width: 250 });
        doc.text(`$${item.price.toFixed(2)}`, 320, y, { width: 60, align: 'right' });
        doc.text(item.quantity.toString(), 390, y, { width: 40, align: 'right' });
        
        const lineTotal = item.price * item.quantity;
        doc.fillColor('#0f172a').text(`$${lineTotal.toFixed(2)}`, 460, y, { width: 85, align: 'right' });
        
        y += 25;
      });

      doc.moveTo(50, y).lineTo(545, y).strokeColor('#e2e8f0').strokeWidth(1).stroke();
      y += 15;

      // --- Calculations Summary ---
      const rightColLabelX = 350;
      const rightColValueX = 460;

      doc.fillColor('#64748b').fontSize(10);
      doc.text('Subtotal:', rightColLabelX, y, { align: 'right', width: 100 });
      doc.fillColor('#0f172a').text(`$${order.subtotal.toFixed(2)}`, rightColValueX, y, { align: 'right', width: 85 });
      y += 15;

      doc.fillColor('#64748b').text('Shipping:', rightColLabelX, y, { align: 'right', width: 100 });
      doc.fillColor('#0f172a').text(`$${order.shippingCost.toFixed(2)}`, rightColValueX, y, { align: 'right', width: 85 });
      y += 15;

      doc.fillColor('#64748b').text('Tax (15%):', rightColLabelX, y, { align: 'right', width: 100 });
      doc.fillColor('#0f172a').text(`$${order.tax.toFixed(2)}`, rightColValueX, y, { align: 'right', width: 85 });
      y += 15;

      if (order.couponCode) {
        doc.fillColor('#0d9488').text(`Discount (${order.couponCode}):`, rightColLabelX, y, { align: 'right', width: 120 });
        doc.text(`-$${order.discountAmount.toFixed(2)}`, rightColValueX, y, { align: 'right', width: 85 });
        y += 15;
      }

      doc.moveTo(350, y).lineTo(545, y).strokeColor('#94a3b8').strokeWidth(1).stroke();
      y += 10;

      doc.fillColor('#0b192c').fontSize(12).text('Grand Total:', rightColLabelX, y, { align: 'right', width: 100, bold: true });
      doc.text(`$${order.total.toFixed(2)}`, rightColValueX, y, { align: 'right', width: 85, bold: true });

      // --- Footer ---
      doc.fillColor('#94a3b8').fontSize(9).text('Thank you for shopping with UmbrellaHub!', 50, 720, { align: 'center' });
      doc.text('For support, email us at support@umbrellahub.com', 50, 735, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve({
          filePath,
          filename
        });
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (e) {
      reject(e);
    }
  });
};
