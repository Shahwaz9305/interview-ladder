export const PAGE_SIZE = 20;

export function paginate(list, pageParam, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(Math.max(parseInt(pageParam, 10) || 1, 1), pages);
  return {
    items: list.slice((page - 1) * size, page * size),
    page,
    pages,
    total: list.length,
  };
}