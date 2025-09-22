# Messy React

---

## 1️⃣ Vấn đề trong mã gốc

| # | Nhóm | Mô tả lỗi | Tác hại | Hướng khắc phục |
|---|---|---|---|---|
|1|Kiểu dữ liệu|`WalletBalance` không có trường `blockchain`; hàm `getPriority` dùng `any`|Mất type-safety, dễ crash|Thêm `blockchain` vào interface, định nghĩa `Blockchain` union|
|2|Logic filter|Dùng biến `lhsPriority` chưa khai báo; filter giữ cả `amount <= 0`|Lọc sai dữ liệu|Tính priority đúng, giữ `priority > -99 && amount > 0`|
|3|Hiệu năng|`getPriority` được tạo & gọi nhiều lần (filter + sort + map)|Bị lặp lại, code khó đọc|Tách `getPriority` ra ngoài, enrich 1 lần rồi sort|
|4|Memo deps|`useMemo` phụ thuộc `prices` nhưng không dùng|Render lại không cần thiết|Bỏ `prices` khỏi deps hoặc dùng trong enrichment|
|5|React key|Dùng `index` làm key|Sai khi re-order, bug state|Dùng key ổn định (blockchain + currency)|
|6|An toàn dữ liệu|`prices[currency]` có thể `undefined`|Tạo `NaN`|Default `0` hoặc check tồn tại|
|7|Định dạng|`toFixed()` không truyền số chữ số thập phân|Hiển thị sai|Chọn rõ số chữ số (vd `toFixed(2)`)|
|8|Bảo trì|Switch priority trong component|Lặp lại, render lại mỗi lần|Tách ra hằng số `PRIORITY`|
|9|Props|Khai báo `BoxProps` nhưng render `<div>`; `children` không dùng|Code thừa|Đổi sang `HTMLAttributes<HTMLDivElement>` hoặc dùng `<Box>`|

---

## 2️⃣ Phiên bản Refactor

```tsx
import React, { useMemo } from "react";

type Blockchain = "Osmosis" | "Ethereum" | "Arbitrum" | "Zilliqa" | "Neo" | string;

interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: Blockchain;
}

interface EnrichedBalance extends WalletBalance {
  priority: number;
  formatted: string;
  usdValue: number;
}

type Prices = Record<string, number>;

const PRIORITY: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

const getPriority = (bc: Blockchain): number => PRIORITY[bc] ?? -99;

const getPriority = (bc: Blockchain): number => PRIORITY[bc] ?? -99;

interface Props extends React.HTMLAttributes<HTMLDivElement> {}

const WalletPage: React.FC<Props> = ({ children, ...rest }) => {
  const balances = useWalletBalances() as WalletBalance[];
  const prices = usePrices() as Prices;

  const rowsData = useMemo<EnrichedBalance[]>(() => {
    return balances
      .map((b) => {
        const priority = getPriority(b.blockchain);
        const price = prices[b.currency] ?? 0;
        return {
          ...b,
          priority,
          usdValue: price * b.amount,
          formatted: b.amount.toFixed(2),
        };
      })
      .filter((b) => b.priority > -99 && b.amount > 0)
      .sort((a, b) => b.priority - a.priority);
  }, [balances, prices]);

  return (
    <div {...rest}>
      {rowsData.map((b) => (
        <WalletRow
          key={`${b.blockchain}-${b.currency}`}
          amount={b.amount}
          usdValue={b.usdValue}
          formattedAmount={b.formatted}
        />
      ))}
      {children}
    </div>
  );
};

export default WalletPage;
