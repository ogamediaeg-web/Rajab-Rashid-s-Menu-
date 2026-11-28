// تنسيق رسالة طلب الواتساب:
// - يعرض الاختيار الذي حدده العميل فقط (مثلاً "نص" أو "كيلو") بدون أقواس إضافية
// - بدون جزء سكرين شوت التحويل، ويكتفي بطلب إرسال السكرين شوت على الواتساب

export function buildWhatsAppOrderMessage({
  items = [],
  totalPrice = 0,
  customerName = '',
  customerPhone = '',
  customerAddress = '',
  notes = ''
}) {
  const orderLines = items.map((item, index) => {
    // نأخذ الاختيار الفعلي للعميل فقط (مثل: نص أو كيلو أو وسط) بدون تكرار الوحدة بين قوسين
    const chosenOption = (item.selectedOption || item.variant || '').trim();
    const optionPart = chosenOption ? ` - ${chosenOption}` : '';
    const qtyPart = item.quantity && item.quantity > 1 ? ` × ${item.quantity}` : '';
    const lineTotal = Number(item.price || 0) * Number(item.quantity || 1);

    return `${index + 1}. ${item.name}${optionPart}${qtyPart} = ${lineTotal} ج.م`;
  });

  const messageParts = [
    'طلب جديد من المنيو الإلكتروني:',
    '',
    ...orderLines,
    '',
    `الإجمالي: ${totalPrice} ج.م`,
    customerName ? `الاسم: ${customerName}` : null,
    customerPhone ? `رقم الهاتف: ${customerPhone}` : null,
    customerAddress ? `العنوان: ${customerAddress}` : null,
    notes ? `ملاحظات: ${notes}` : null,
    '',
    'برجاء إرسال السكرين شوت هنا على الواتساب لتأكيد الطلب.'
  ];

  return messageParts.filter((line) => line !== null).join('\n');
}

export function openWhatsAppOrder(phoneNumber, orderData) {
  const cleanPhone = String(phoneNumber).replace(/[^0-9]/g, '');
  const text = encodeURIComponent(buildWhatsAppOrderMessage(orderData));
  const url = `https://wa.me/${cleanPhone}?text=${text}`;
  window.open(url, '_blank');
}
