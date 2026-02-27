import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Order } from './types';

export function generateInvoicePDF(order: Order) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 105, 20, { align: 'center' });
  
  // Company Info
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('FarmCloud Livestock', 150, 35);
  doc.setFont('helvetica', 'normal');
  doc.text('Dubai, UAE', 150, 40);
  doc.text('farm@cloud.ae', 150, 45);
  doc.text('+971 50 123 4567', 150, 50);
  
  // Invoice Details
  doc.setFont('helvetica', 'bold');
  doc.text(`Invoice #: INV-${order.order_number}`, 20, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date: ${new Date(order.created_at).toLocaleDateString()}`, 20, 40);
  doc.text(`Payment: ${order.payment_method}`, 20, 45);
  doc.text(`Status: ${order.payment_status}`, 20, 50);
  
  // Customer Info
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, 65);
  doc.setFont('helvetica', 'normal');
  doc.text(order.customer_name || `Customer #${order.customer}`, 20, 70);
  if (order.delivery_address) {
    doc.text(order.delivery_address, 20, 75);
  }
  
  // Items Table
  const tableData = order.items?.map(item => [
    item.item_name,
    item.quantity.toString(),
    `AED ${parseFloat(item.unit_price).toFixed(2)}`,
    `AED ${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}`
  ]) || [];
  
  autoTable(doc, {
    startY: 85,
    head: [['Description', 'Quantity', 'Unit Price', 'Total']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [34, 197, 94] },
    styles: { fontSize: 10 },
  });
  
  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', 130, finalY);
  doc.text(`AED ${order.subtotal}`, 180, finalY, { align: 'right' });
  
  doc.text('Delivery Fee:', 130, finalY + 5);
  doc.text(`AED ${order.delivery_fee}`, 180, finalY + 5, { align: 'right' });
  
  if (parseFloat(order.discount_amount || '0') > 0) {
    doc.setTextColor(255, 0, 0);
    doc.text('Discount:', 130, finalY + 10);
    doc.text(`- AED ${order.discount_amount}`, 180, finalY + 10, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  }
  
  // Total
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  const totalY = parseFloat(order.discount_amount || '0') > 0 ? finalY + 15 : finalY + 10;
  doc.line(130, totalY, 180, totalY);
  doc.text('Total:', 130, totalY + 6);
  doc.text(`AED ${order.total_amount}`, 180, totalY + 6, { align: 'right' });
  
  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(128, 128, 128);
  doc.text('Thank you for your business!', 105, 280, { align: 'center' });
  doc.text('For questions, contact us at farm@cloud.ae', 105, 285, { align: 'center' });
  
  // Save
  doc.save(`invoice-${order.order_number}.pdf`);
}
