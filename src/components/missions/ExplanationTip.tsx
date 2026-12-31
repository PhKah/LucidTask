export const explanationMessage = 'Vui lòng nhập giải trình có ít nhất 10 ký tự và chứa chữ cái.';

export function validExplanation(value: string) {
  const text = value.trim();
  return Array.from(text).length >= 10 && /\p{L}/u.test(text);
}

export function ExplanationTip({ value }: { value: string }) {
  const text = value.trim();
  if (text.length < 10 || !(/^\d+$/.test(text) || /^(.)\1+$/u.test(text))) return null;
  return <p className="mt-1 text-xs font-bold">
    Thử thêm một câu giải thích lý do để người đọc hiểu lựa chọn của bạn.
  </p>;
}
