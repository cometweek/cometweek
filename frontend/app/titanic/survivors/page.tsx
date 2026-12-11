import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const SURVIVORS_COLUMNS = [
  { key: "passenger_id", label: "승객 번호" },
  { key: "survived", label: "생존 여부" },
  { key: "pclass", label: "객실 등급" },
  { key: "name", label: "이름" },
  { key: "sex", label: "성별" },
  { key: "age", label: "나이" },
  { key: "sibsp", label: "형제·배우자 수" },
  { key: "parch", label: "부모·자녀 수" },
  { key: "ticket", label: "승선권 번호" },
  { key: "fare", label: "운임" },
  { key: "cabin", label: "객실 번호" },
  { key: "embarked", label: "탑승 항구" },
] as const;

export default function TitanicSurvivorsPage() {
  return (
    <main className="flex min-w-0 flex-1 justify-center pt-2">
      <div className="flex w-full max-w-6xl flex-col gap-6">
        <Card
          aria-label="타이타닉 학습 데이터 생존자 목록"
          className="w-full rounded-2xl border border-border p-6 shadow-sm ring-0"
        >
          <CardHeader className="border-b border-border px-0 pb-4">
            <CardTitle className="text-xl font-bold tracking-tight">
              학습 데이터 생존자 목록
            </CardTitle>
            <CardDescription className="text-xs">
              타이타닉 승객 학습 데이터 생존자
            </CardDescription>
          </CardHeader>

          <CardContent className="px-0 pt-2">
            <div className="rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    {SURVIVORS_COLUMNS.map(({ key, label }) => (
                      <TableHead key={key} scope="col" className="px-3">
                        {label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody />
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
