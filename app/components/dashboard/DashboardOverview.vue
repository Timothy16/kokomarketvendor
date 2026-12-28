<script setup lang="ts">
/** Approved Overview: today's numbers for the shop(s) in view, and by shop with All shops. */
const { selectShop } = useVendorAccount()
const { totals, ordersChangeLabel, deliveryShare, shopRows, settingUp, isAllShops, loading, failed, refresh } = useOverviewStats()

function viewShop(id: string) {
  selectShop(id)
  return navigateTo('/dashboard')
}

const linkClass = 'rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500'
// Not `text-table-head`: that name is also a colour token (#F7FAF8), which would make the text invisible.
const th = 'h-[46px] px-4 text-left align-middle text-xs font-bold uppercase tracking-[0.03em] text-faint first:pl-6 last:pr-6'
const td = 'px-4 align-middle first:pl-6 last:pr-6'
</script>

<template>
  <div class="flex flex-col gap-6 lg:gap-8">
    <!-- Shops that aren't live yet -->
    <div
      v-if="settingUp.length"
      class="flex flex-col gap-3"
    >
      <DashboardSetupBar
        v-for="(shop, i) in settingUp"
        :key="shop.id"
        :shop="shop"
        :primary="i === 0"
      />
    </div>

    <!-- Loading -->
    <ul
      v-if="loading"
      class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5"
      aria-busy="true"
      aria-label="Loading today's numbers"
    >
      <li
        v-for="n in 4"
        :key="n"
        class="h-[118px] animate-pulse rounded-card bg-chip sm:h-[130px]"
      />
    </ul>

    <!-- Couldn't load -->
    <div
      v-else-if="failed || !totals"
      class="flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-[17px] font-bold text-ink">
        We couldn't load today's numbers
      </p>
      <p class="text-[15px] text-soft">
        Check your connection and try again.
      </p>
      <BaseButton
        variant="secondary"
        size="sm"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <template v-else>
      <!-- Today's numbers -->
      <ul
        class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5"
        aria-label="Today"
      >
        <DashboardStatCard
          label="Orders today"
          :value="String(totals.orders)"
          :note="ordersChangeLabel"
          :note-tone="totals.ordersChange > 0 ? 'positive' : 'soft'"
        >
          <template #icon>
            <IconReceipt :size="17" />
          </template>
        </DashboardStatCard>
        <DashboardStatCard
          label="Your sales today"
          :value="totals.sales"
          :note="`From ${totals.completedOrders} completed ${totals.completedOrders === 1 ? 'order' : 'orders'}`"
        >
          <template #icon>
            <IconWallet :size="17" />
          </template>
        </DashboardStatCard>
        <DashboardStatCard
          label="Delivery · pickup"
          :value="`${totals.delivery} · ${totals.pickup}`"
        >
          <template #icon>
            <IconBike :size="17" />
          </template>
          <BaseProgress
            :value="deliveryShare"
            size="md"
            :label="`${totals.delivery} delivery and ${totals.pickup} pickup orders`"
            class="mt-3"
          />
        </DashboardStatCard>
        <DashboardStatCard
          label="Avg. time to accept"
          :value="totals.avgAccept"
          :note="`Limit is ${totals.limitMinutes} minutes`"
        >
          <template #icon>
            <IconClock :size="17" />
          </template>
        </DashboardStatCard>
      </ul>

      <!-- By shop (all shops only) -->
      <section
        v-if="isAllShops"
        aria-labelledby="by-shop-title"
      >
        <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id="by-shop-title"
            class="text-lg font-bold leading-[1.3] text-ink"
          >
            By shop
          </h2>
          <p class="text-sm text-soft sm:text-[15px]">
            Today · sales are on completed orders
          </p>
        </div>

        <!-- Table: tablets and up -->
        <div class="mt-3 hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
          <table class="w-full min-w-[760px] text-[15px] text-ink">
            <thead class="bg-table-head">
              <tr>
                <th :class="th">
                  Shop
                </th>
                <th :class="th">
                  Orders
                </th>
                <th :class="[th, 'text-right']">
                  Sales
                </th>
                <th :class="th">
                  Delivery · pickup
                </th>
                <th :class="th">
                  Avg. accept
                </th>
                <th :class="th">
                  Status
                </th>
                <th :class="th">
                  <span class="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in shopRows"
                :key="row.id"
                class="h-[68px] border-t border-line"
              >
                <td :class="td">
                  <span class="flex items-center gap-3">
                    <BaseBrandMark
                      :name="row.name"
                      :src="row.logoUrl"
                      shape="circle"
                      size="md"
                    />
                    <span class="min-w-0">
                      <span class="block font-bold leading-[1.3]">{{ row.name }}</span>
                      <span
                        v-if="row.landmark"
                        class="block text-sm text-soft"
                      >{{ row.landmark }}</span>
                    </span>
                  </span>
                </td>
                <td :class="td">
                  {{ row.orders }}
                </td>
                <td :class="[td, 'text-right font-bold']">
                  {{ row.sales }}
                </td>
                <td :class="td">
                  {{ row.split }}
                </td>
                <td :class="td">
                  {{ row.avgAccept }}
                </td>
                <td :class="td">
                  <BaseTag :tone="row.live ? 'success' : 'warning'">
                    {{ row.live ? 'Live' : 'Setting up' }}
                  </BaseTag>
                </td>
                <td :class="[td, 'text-right']">
                  <button
                    v-if="row.shop"
                    type="button"
                    :class="linkClass"
                    @click="viewShop(row.shop.id)"
                  >
                    View shop<span class="sr-only">: {{ row.name }}</span>
                  </button>
                </td>
              </tr>
              <tr class="h-[68px] border-t border-line bg-table-head font-bold">
                <td :class="td">
                  All shops
                </td>
                <td :class="td">
                  {{ totals.orders }}
                </td>
                <td :class="[td, 'text-right']">
                  {{ totals.sales }}
                </td>
                <td :class="td">
                  {{ totals.delivery }} · {{ totals.pickup }}
                </td>
                <td :class="td">
                  {{ totals.avgAccept }}
                </td>
                <td :class="td" />
                <td :class="td" />
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Cards: phones -->
        <ul class="mt-3 flex flex-col gap-3 md:hidden">
          <li
            v-for="row in shopRows"
            :key="row.id"
            class="rounded-card border border-line bg-surface p-4"
          >
            <div class="flex items-center gap-3">
              <BaseBrandMark
                :name="row.name"
                :src="row.logoUrl"
                shape="circle"
                size="md"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate font-bold leading-[1.3] text-ink">
                  {{ row.name }}
                </p>
                <p
                  v-if="row.landmark"
                  class="truncate text-sm text-soft"
                >
                  {{ row.landmark }}
                </p>
              </div>
              <BaseTag :tone="row.live ? 'success' : 'warning'">
                {{ row.live ? 'Live' : 'Setting up' }}
              </BaseTag>
            </div>
            <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-3 text-sm">
              <div>
                <dt class="text-soft">
                  Orders
                </dt>
                <dd class="font-bold text-ink">
                  {{ row.orders }}
                </dd>
              </div>
              <div>
                <dt class="text-soft">
                  Sales
                </dt>
                <dd class="font-bold text-ink">
                  {{ row.sales }}
                </dd>
              </div>
              <div>
                <dt class="text-soft">
                  Delivery · pickup
                </dt>
                <dd class="font-bold text-ink">
                  {{ row.split }}
                </dd>
              </div>
              <div>
                <dt class="text-soft">
                  Avg. accept
                </dt>
                <dd class="font-bold text-ink">
                  {{ row.avgAccept }}
                </dd>
              </div>
            </dl>
            <button
              v-if="row.shop"
              type="button"
              :class="[linkClass, 'mt-3']"
              @click="viewShop(row.shop.id)"
            >
              View shop<span class="sr-only">: {{ row.name }}</span>
            </button>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
