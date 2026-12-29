// 一门学科一份离线包（与用户交付约定一致），另由 build_offline.mjs 单独打《山河人间》长卷包
export const OFFLINE_SUBJECTS = [
  { slug: 'physics', label: '物理', htmlMB: 25, zipMB: 15 },
  { slug: 'chemistry', label: '化学', htmlMB: 25, zipMB: 15 },
  { slug: 'biology', label: '生物', htmlMB: 25, zipMB: 15 },
  { slug: 'geography', label: '地理', htmlMB: 25, zipMB: 15 },
  { slug: 'math', label: '数学', htmlMB: 25, zipMB: 15 },
  { slug: 'english', label: '英语', htmlMB: 60, zipMB: 40 },
];

export function includesBook(pack, book) {
  return pack.bookId ? pack.bookId === book.id : pack.label === book.title.split(' ')[0];
}

export const offlinePath = (subject, extension) => `/offline-${subject.slug}.${extension}`;
export const offlineFolder = (subject) => `活页课本-${subject.label}`;
export const offlineHtmlName = (subject) => `${offlineFolder(subject)}.html`;
export const offlineZipName = (...subjects) => `活页课本（${subjects.map(({ label }) => label).join('、')}离线版）.zip`;
