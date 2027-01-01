export function getPostingFeePaidCount(paidPostCount: number): number {
  const completedPosts = Math.max(0, Math.floor(paidPostCount));
  return 50 + completedPosts * 100;
}
