import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export const generateInvoicePDF = (order, user) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const fileName = `invoice-${order.orderId}.pdf`;
      const filePath = path.join(process.cwd(), 'invoices', fileName);

      // Create invoices directory if it doesn't exist
      const dir = path.join(process.cwd(), 'invoices');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header
      doc
        .fontSize(20)
        .fillColor('#0ea5e9')
        .text('KANHA DENTAL SHOP', 50, 50);

      doc
        .fontSize(10)
        .fillColor('#64748b')
        .text('123 Dental Market, Cuttack, Odisha - 753001', 50, 75)
        .text('Phone: +91 98765 43210 | Email: support@kanhadental.com', 50, 90)
        .text('GST: 21XXXXX1234X1ZX', 50, 105);

      // Invoice Title
      doc
        .fontSize(16)
        .fillColor('#1e293b')
        .text('TAX INVOICE', 400, 50);

      // Invoice Details Box
      doc
        .fontSize(10)
        .fillColor('#64748b')
        .text(`Invoice No: ${order.invoiceNo || order.orderId}`, 400, 75)
        .text(`Order ID: ${order.orderId}`, 400, 90)
        .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 400, 105)
        .text(`Payment: ${order.paymentMethod}`, 400, 120);

      // Line separator
      doc
        .strokeColor('#e2e8f0')
        .lineWidth(1)
        .moveTo(50, 140)
        .lineTo(550, 140)
        .stroke();

      // Bill To section
      doc
        .fontSize(12)
        .fillColor('#1e293b')
        .text('BILL TO:', 50, 160);

      doc
        .fontSize(10)
        .fillColor('#64748b')
        .text(order.customerName || user?.name || 'Customer', 50, 180)
        .text(order.customerPhone || user?.phone || '', 50, 195);

      if (order.address && order.address.street) {
        doc
          .text(order.address.street, 50, 210)
          .text(`${order.address.city}, ${order.address.state} - ${order.address.pin}`, 50, 225);
      }

      // Table Header
      const tableTop = 270;
      doc
        .fontSize(10)
        .fillColor('#1e293b')
        .text('#', 50, tableTop)
        .text('Item', 80, tableTop)
        .text('Qty', 320, tableTop)
        .text('Price', 370, tableTop)
        .text('Disc%', 430, tableTop)
        .text('Amount', 490, tableTop);

      // Table header line
      doc
        .strokeColor('#e2e8f0')
        .lineWidth(1)
        .moveTo(50, tableTop + 15)
        .lineTo(550, tableTop + 15)
        .stroke();

      // Table Items
      let yPosition = tableTop + 25;
      order.items.forEach((item, index) => {
        const discount = item.mrp > 0 ? Math.round((1 - item.price / item.mrp) * 100) : 0;
        
        doc
          .fontSize(9)
          .fillColor('#64748b')
          .text(index + 1, 50, yPosition)
          .text(item.name.substring(0, 35), 80, yPosition)
          .text(item.qty, 320, yPosition)
          .text(`₹${item.price.toLocaleString()}`, 370, yPosition)
          .text(`${discount}%`, 430, yPosition)
          .text(`₹${item.total.toLocaleString()}`, 490, yPosition);

        if (item.brand) {
          doc
            .fontSize(8)
            .fillColor('#94a3b8')
            .text(item.brand, 80, yPosition + 12);
        }

        yPosition += 30;

        // Add new page if needed
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }
      });

      // Summary section
      yPosition += 10;
      doc
        .strokeColor('#e2e8f0')
        .lineWidth(1)
        .moveTo(50, yPosition)
        .lineTo(550, yPosition)
        .stroke();

      yPosition += 15;

      // Subtotal
      doc
        .fontSize(10)
        .fillColor('#64748b')
        .text('Subtotal:', 380, yPosition)
        .fillColor('#1e293b')
        .text(`₹${order.subtotal.toLocaleString()}`, 490, yPosition);

      yPosition += 20;

      // GST
      doc
        .fillColor('#64748b')
        .text('GST (18%):', 380, yPosition)
        .fillColor('#1e293b')
        .text(`₹${order.gst.toLocaleString()}`, 490, yPosition);

      yPosition += 20;

      // Shipping
      if (order.shipping > 0) {
        doc
          .fillColor('#64748b')
          .text('Shipping:', 380, yPosition)
          .fillColor('#1e293b')
          .text(`₹${order.shipping.toLocaleString()}`, 490, yPosition);
        yPosition += 20;
      }

      // Discount
      if (order.discount > 0) {
        doc
          .fillColor('#059669')
          .text('Discount:', 380, yPosition)
          .text(`-₹${order.discount.toLocaleString()}`, 490, yPosition);
        yPosition += 20;
      }

      // Total line
      doc
        .strokeColor('#e2e8f0')
        .lineWidth(1)
        .moveTo(380, yPosition)
        .lineTo(550, yPosition)
        .stroke();

      yPosition += 15;

      // Grand Total
      doc
        .fontSize(12)
        .fillColor('#1e293b')
        .text('TOTAL:', 380, yPosition)
        .fontSize(14)
        .fillColor('#0ea5e9')
        .text(`₹${order.total.toLocaleString()}`, 490, yPosition);

      // Footer
      yPosition += 60;
      doc
        .fontSize(9)
        .fillColor('#64748b')
        .text('Amount in Words:', 50, yPosition)
        .fillColor('#1e293b')
        .text(numberToWords(order.total) + ' Rupees Only', 50, yPosition + 15);

      // Terms & Conditions
      yPosition += 50;
      doc
        .fontSize(8)
        .fillColor('#94a3b8')
        .text('Terms & Conditions:', 50, yPosition)
        .text('1. Goods once sold cannot be returned or exchanged.', 50, yPosition + 15)
        .text('2. Warranty as per manufacturer terms.', 50, yPosition + 28)
        .text('3. Subject to Cuttack jurisdiction.', 50, yPosition + 41);

      // Signature
      doc
        .fontSize(9)
        .fillColor('#1e293b')
        .text('Authorized Signatory', 420, yPosition + 50);

      doc
        .strokeColor('#1e293b')
        .lineWidth(1)
        .moveTo(420, yPosition + 80)
        .lineTo(530, yPosition + 80)
        .stroke();

      // Thank you note
      const pageHeight = doc.page.height;
      doc
        .fontSize(10)
        .fillColor('#0ea5e9')
        .text('Thank you for your business!', 50, pageHeight - 60, {
          align: 'center',
          width: 500,
        });

      doc.end();

      stream.on('finish', () => {
        resolve({ filePath, fileName });
      });

      stream.on('error', (error) => {
        reject(error);
      });

    } catch (error) {
      reject(error);
    }
  });
};

// Helper: Convert number to words (Indian system)
const numberToWords = (num) => {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

  if (num === 0) return 'Zero';

  const convert = (n) => {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '');
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '');
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '');
  };

  return convert(Math.floor(num));
};

export default generateInvoicePDF;
