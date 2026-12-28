// So sánh dòng, giới hạn bộ nhớ khi hai phiên bản rất dài.
export function soSanhVanBan(cu, moi) {
  const tach = (value) => (value ? String(value).replace(/\r\n?/g, '\n').split('\n') : [])
  const a = tach(cu),
    b = tach(moi)
  const rows = []
  let dau = 0,
    ac = a.length,
    bc = b.length
  const them = (loai, noiDung) => rows.push({ loai, noiDung })
  while (dau < ac && dau < bc && a[dau] === b[dau]) them('giong', a[dau++])
  while (ac > dau && bc > dau && a[ac - 1] === b[bc - 1]) {
    ac--
    bc--
  }
  const x = ac - dau,
    y = bc - dau
  if ((x + 1) * (y + 1) <= 1000000) {
    const dp = Array.from({ length: x + 1 }, () => new Uint32Array(y + 1))
    for (let i = x - 1; i >= 0; i--)
      for (let j = y - 1; j >= 0; j--)
        dp[i][j] =
          a[dau + i] === b[dau + j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1])
    let i = 0,
      j = 0
    while (i < x || j < y) {
      if (i < x && j < y && a[dau + i] === b[dau + j]) {
        them('giong', a[dau + i])
        i++
        j++
      } else if (i < x && (j === y || dp[i + 1][j] >= dp[i][j + 1])) them('xoa', a[dau + i++])
      else them('them', b[dau + j++])
    }
  } else {
    for (const dong of a.slice(dau, ac)) them('xoa', dong)
    for (const dong of b.slice(dau, bc)) them('them', dong)
  }
  for (const dong of a.slice(ac)) them('giong', dong)
  return rows
}
