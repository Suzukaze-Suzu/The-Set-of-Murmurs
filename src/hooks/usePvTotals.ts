// 报尾的访客总数（2026-12-05 丙案）
// 初值取 localStorage 里上次成功值 → 库没回来时显示的是**真数字**而不是 0；
// 连上次都没有就返回 null，调用方整枚不渲染（旧教训：计数不许显示 0）。

import { useEffect, useState } from 'react';
import { fetchTotals, readCachedTotals, type PvNums } from '../lib/pv';

export function usePvTotals(): PvNums | null {
  const [totals, setTotals] = useState<PvNums | null>(() => readCachedTotals());

  useEffect(() => {
    let alive = true;
    void fetchTotals().then((t) => {
      if (alive && t) setTotals(t);
    });
    return () => {
      alive = false;
    };
  }, []);

  return totals;
}
