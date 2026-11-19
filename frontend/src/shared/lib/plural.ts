/** "1 activo" / "3 activos". Pass `many` for irregular plurals. */
export const plural = (n: number, one: string, many = `${one}s`): string =>
  `${n} ${n === 1 ? one : many}`;