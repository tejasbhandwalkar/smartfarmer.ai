export interface EncodedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
}

export async function compressImageFile(file: File, maxWidth = 900): Promise<EncodedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const dataUrl = String(reader.result);
          resolve({
            dataUrl,
            base64: dataUrl.split(',')[1] || '',
            mimeType: file.type || 'image/jpeg',
            name: file.name,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, 0.8);
        resolve({
          dataUrl,
          base64: dataUrl.split(',')[1] || '',
          mimeType,
          name: file.name,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
