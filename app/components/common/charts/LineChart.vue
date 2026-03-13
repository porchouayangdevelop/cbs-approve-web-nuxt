<script lang="ts" setup>
export type Data = {
  month: string;
  status: string;
  count: number;
};

export interface Categories {
  status: {
    name: string;
    color: string;
  };
  count: {
    name: string;
    color: string;
  };
}

defineOptions({
  tags: ["linecharts", "multilines"],
});

withDefaults(
  defineProps<{
    showTitle?: boolean;
  }>(),
  {
    showTitle: true,
  },
);

const data = computed((): Data[] => [
  {
    month: "Jan",
    status: "Active",
    count: 10,
  },
  {
    month: "Feb",
    status: "InActive",
    count: 20,
  },
  {
    month: "Mar",
    status: "Active",
    count: 15,
  },
  {
    month: "Apr",
    status: "InActive",
    count: 6,
  },
  {
    month: "May",
    status: "InActive",
    count: 3,
  },
  {
    month: "June",
    status: "Active",
    count: 30,
  },
  {
    month: "July",
    status: "Block",
    count: 35,
  },
  {
    month: "Aug",
    status: "Block",
    count: 22,
  },
  {
    month: "Sep",
    status: "New",
    count: 29,
  },
  {
    month: "Oct",
    status: "InActive",
    count: 32,
  },
  {
    month: "Nov",
    status: "Active",
    count: 43,
  },
  {
    month: "Dec",
    status: "Active",
    count: 60,
  },
]);

const category: Record<string, BulletLegendItemInterface> = {
  status: { name: "Status", color: "#3b82f6" },
  count: { name: "Count", color: "#10b981" },
};

const xFormatter = (i: number, _?: number, _ticks?: number[]): string => {
  return data.value[i]?.month ?? "";
};
</script>

<template>
  <div>
    <LineChart :data="data" height="300" y-label="Number of visits" :x-num-ticks="12" :categories="category"
      :stacked="true" :x-formatter="xFormatter" :y-grid-line="true" :curve-type="CurveType.MonotoneX"
      :legend-position="LegendPosition.TopRight" :hide-legend="false" />
  </div>
</template>

<style></style>
