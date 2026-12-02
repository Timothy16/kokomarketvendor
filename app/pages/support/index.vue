<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Help & support' })
useSeoMeta({ title: 'Help & support · Koko Market for Business' })

const { contacts, requests, formatOpened } = useSupport()
</script>

<template>
  <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-4 lg:gap-6">
    <!-- Contact -->
    <ul class="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 xl:gap-6">
      <SupportContactCard
        title="WhatsApp the vendor team"
        text="Fastest. Usually a reply within 10 minutes, 8 AM – 11 PM."
        :href="contacts.whatsappHref"
        external
      >
        <template #icon>
          <NuxtImg
            src="/images/whatsapp.png"
            alt=""
            width="44"
            height="44"
            densities="x1 x2"
            class="size-10 md:size-11"
          />
        </template>
        <span class="w-full text-center">Open WhatsApp</span>
      </SupportContactCard>

      <SupportContactCard
        title="Call us"
        text="For urgent order or rider problems during opening hours."
        :href="contacts.phoneHref"
      >
        <template #icon>
          <span class="grid size-10 place-items-center rounded-input bg-g-500 text-white md:size-11">
            <IconPhoneCall />
          </span>
        </template>
        <span class="sr-only">Call </span>{{ contacts.phone }}
      </SupportContactCard>

      <SupportContactCard
        title="Email"
        text="For documents, payouts and anything that can wait."
        :href="contacts.emailHref"
      >
        <template #icon>
          <span class="grid size-10 place-items-center rounded-input bg-neutral text-white md:size-11">
            <IconMail />
          </span>
        </template>
        <span class="sr-only">Email </span>{{ contacts.email }}
      </SupportContactCard>
    </ul>

    <!-- Phones: requests before questions. Desktop: questions left, requests right. -->
    <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] lg:gap-6">
      <section
        class="rounded-card border border-line bg-surface px-5 py-5 sm:px-6 sm:py-6 lg:order-2"
        aria-labelledby="requests-title"
      >
        <div class="flex items-center justify-between gap-4">
          <h2
            id="requests-title"
            class="text-lg font-bold leading-[1.3] text-ink"
          >
            Your requests
          </h2>
          <NuxtLink
            to="/support/requests"
            class="rounded-sm text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
          >
            New request
          </NuxtLink>
        </div>
        <ul class="mt-2">
          <li
            v-for="request in requests"
            :key="request.id"
            class="border-b border-line last:border-b-0"
          >
            <NuxtLink
              to="/support/requests"
              class="flex items-center gap-3 rounded-sm py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            >
              <span class="min-w-0 flex-1">
                <span class="block truncate text-[16px] font-bold leading-[1.3] text-ink">{{ request.title }}</span>
                <span class="mt-0.5 block text-sm text-soft">{{ request.id }} · opened {{ formatOpened(request.openedAt) }}</span>
              </span>
              <BaseTag :tone="SUPPORT_REQUEST_STATUS[request.status].tone">
                {{ SUPPORT_REQUEST_STATUS[request.status].label }}
              </BaseTag>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <SupportFaq class="lg:order-1" />
    </div>
  </div>
</template>
