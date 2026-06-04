import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { appCopy } from "@/lib/constants/copy";

type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-dashed bg-slate-50 p-6 text-sm text-slate-600">
          {appCopy.dashboard.placeholder}
        </div>
      </CardContent>
    </Card>
  );
}
