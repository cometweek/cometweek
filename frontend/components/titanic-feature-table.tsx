"use client";

import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTitanicStore, type FeatureGroup } from "@/store/titanic-store";

const FEATURE_COLUMNS = [
  "사용",
  "피처",
  "데이터 타입",
  "스케일",
  "결측치",
  "아웃라이어",
  "처리 방법",
] as const;

type TitanicFeatureTableProps = {
  group: FeatureGroup;
  title: string;
  description: string;
};

export function TitanicFeatureTable({
  group,
  title,
  description,
}: TitanicFeatureTableProps) {
  const featureGroup = useTitanicStore((state) => state.featureGroups[group]);
  const featureProfiles = featureGroup.profiles;
  const featuresLoading = featureGroup.loading;
  const featuresError = featureGroup.error;
  const featureSelections = useTitanicStore(
    (state) => state.featureSelections
  );
  const fetchFeatures = useTitanicStore((state) => state.fetchFeatures);
  const setFeatureUsed = useTitanicStore((state) => state.setFeatureUsed);
  const setFeatureMethod = useTitanicStore((state) => state.setFeatureMethod);

  useEffect(() => {
    if (useTitanicStore.getState().featureGroups[group].profiles.length > 0) {
      return;
    }
    const controller = new AbortController();
    void fetchFeatures(group, controller.signal);
    return () => controller.abort();
  }, [fetchFeatures, group]);

  const usedCount = featureProfiles.filter(
    ({ feature_name }) => featureSelections[feature_name]?.is_used
  ).length;

  return (
    <Card
      aria-label={title}
      className="border border-border bg-background/60 p-5 ring-0"
    >
      <CardHeader className="flex flex-wrap items-end justify-between gap-2 px-0 pb-1">
        <div>
          <CardTitle className="text-base font-bold">{title}</CardTitle>
          <CardDescription className="text-xs">{description}</CardDescription>
        </div>
        {featureProfiles.length > 0 && (
          <span className="text-xs text-muted-foreground">
            사용 피처 {usedCount} / {featureProfiles.length}
          </span>
        )}
      </CardHeader>

      <CardContent className="px-0 pt-2">
        {featuresError ? (
          <p role="alert" className="text-xs text-destructive">
            {featuresError}
          </p>
        ) : featuresLoading || featureProfiles.length === 0 ? (
          <p className="text-xs text-muted-foreground">불러오는 중...</p>
        ) : (
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  {FEATURE_COLUMNS.map((column) => (
                    <TableHead key={column} scope="col" className="px-3">
                      {column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {featureProfiles.map((profile) => {
                  const selection = featureSelections[profile.feature_name];
                  const isUsed = selection?.is_used ?? false;
                  const featureText = `${profile.label_ko} (${profile.feature_name})`;

                  return (
                    <TableRow
                      key={profile.feature_name}
                      className={isUsed ? undefined : "text-muted-foreground"}
                    >
                      <TableCell className="px-3">
                        <Checkbox
                          checked={isUsed}
                          onCheckedChange={(checked) =>
                            setFeatureUsed(profile.feature_name, checked)
                          }
                          aria-label={`${featureText} 사용`}
                        />
                      </TableCell>
                      <TableCell className="px-3 font-medium">
                        {featureText}
                      </TableCell>
                      <TableCell className="px-3">{profile.data_type}</TableCell>
                      <TableCell className="px-3">{profile.scale}</TableCell>
                      <TableCell
                        className={`px-3 ${
                          profile.missing_count > 0
                            ? "font-semibold text-amber-600 dark:text-amber-400"
                            : ""
                        }`}
                      >
                        {profile.missing_count}
                      </TableCell>
                      <TableCell
                        className={`px-3 ${
                          profile.outlier_count
                            ? "font-semibold text-rose-600 dark:text-rose-400"
                            : ""
                        }`}
                      >
                        {profile.outlier_count ?? "-"}
                      </TableCell>
                      <TableCell className="px-3">
                        <Select
                          items={profile.handling_options}
                          value={selection?.method ?? profile.default_method}
                          onValueChange={(value) => {
                            if (value) setFeatureMethod(profile.feature_name, value);
                          }}
                          disabled={!isUsed}
                        >
                          <SelectTrigger
                            aria-label={`${featureText} 처리 방법`}
                            className="h-8 w-48 bg-background text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {profile.handling_options.map(({ value, label }) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
