// إدارة الأصناف في الداش بورد:
// 1. رفع صور متعددة لأكثر من صنف في نفس الجلسة بدون مسح الصور السابقة
// 2. زر إخفاء/إظهار الصنف لو خلص (isAvailable)

export class MenuDashboardManager {
  constructor({ items = [], uploadImageFn, saveItemFn }) {
    // نخزن الأصناف في Map بالـ ID لضمان عدم تداخل البيانات بين الأصناف
    this.itemsMap = new Map(items.map((item) => [item.id, { ...item }]));
    this.uploadImageFn = uploadImageFn; // دالة رفع الصورة (مثلاً إلى Firebase Storage أو Cloudinary)
    this.saveItemFn = saveItemFn;       // دالة حفظ الصنف في قاعدة البيانات (مثلاً Firestore)
    this.uploadingIds = new Set();
  }

  getAllItems() {
    return Array.from(this.itemsMap.values());
  }

  // رفع صورة لصنف محدد بالـ ID بدون مسح باقي الأصناف
  async handleItemImageChange(itemId, file, onProgressUpdate) {
    if (!file || !this.itemsMap.has(itemId)) return;

    this.uploadingIds.add(itemId);
    if (onProgressUpdate) onProgressUpdate(this.getAllItems(), this.uploadingIds);

    try {
      // 1. معاينة فورية محلية للصنف ده بس
      const previewUrl = URL.createObjectURL(file);
      const currentItem = this.itemsMap.get(itemId);
      this.itemsMap.set(itemId, { ...currentItem, imageUrl: previewUrl });
      if (onProgressUpdate) onProgressUpdate(this.getAllItems(), this.uploadingIds);

      // 2. رفع الصورة الفعلي والحصول على الرابط الدائم
      const uploadedUrl = await this.uploadImageFn(file, itemId);

      // 3. تحديث نفس الصنف بالرابط الدائم وحفظه فوراً في الداتابيز
      const latestItem = this.itemsMap.get(itemId);
      const updatedItem = { ...latestItem, imageUrl: uploadedUrl };
      this.itemsMap.set(itemId, updatedItem);

      if (this.saveItemFn) {
        await this.saveItemFn(updatedItem);
      }
    } finally {
      this.uploadingIds.delete(itemId);
      if (onProgressUpdate) onProgressUpdate(this.getAllItems(), this.uploadingIds);
    }
  }

  // إخفاء الصنف أو إظهاره (خلص / متاح)
  async toggleItemAvailability(itemId, onUpdate) {
    if (!this.itemsMap.has(itemId)) return;

    const currentItem = this.itemsMap.get(itemId);
    const updatedItem = {
      ...currentItem,
      isAvailable: currentItem.isAvailable === false ? true : false
    };

    this.itemsMap.set(itemId, updatedItem);
    if (onUpdate) onUpdate(this.getAllItems());

    if (this.saveItemFn) {
      await this.saveItemFn(updatedItem);
    }
  }
}

// فلترة الأصناف في صفحة العميل لإخفاء الأصناف غير المتاحة
export function getVisibleMenuItems(items) {
  return items.filter((item) => item.isAvailable !== false);
}
