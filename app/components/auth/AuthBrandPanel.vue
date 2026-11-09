<template>
  <aside
    class="relative flex w-auth-panel shrink-0 flex-col overflow-hidden bg-g-900 px-14 pb-12 pt-14"
    aria-label="About Koko Market for Business"
  >
    <!-- Photo (no text baked in) + overlays -->
    <NuxtImg
      src="/images/auth-vendor.jpg"
      alt=""
      width="560"
      height="1024"
      sizes="560px"
      densities="x1 x2"
      fetchpriority="high"
      class="absolute inset-0 size-full object-cover"
    />
    <div
      class="absolute inset-0 bg-gradient-to-b from-g-900/30 from-[31.276%] to-g-900 to-[59.442%]"
      aria-hidden="true"
    />
    <div
      class="absolute -right-[180px] -top-40 size-[460px] rounded-full bg-[radial-gradient(circle,theme(colors.g.700)_0%,transparent_70%)]"
      aria-hidden="true"
    />

    <div class="relative flex flex-1 flex-col">
      <AuthLogo tone="dark" />

      <div class="mt-auto pt-12">
        <!-- Each line slides up from behind its own mask; pb/-mb keep descenders unclipped. -->
        <p class="max-w-[360px] text-display leading-[1.08] text-white">
          <span class="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
            <span class="block motion-safe:animate-line-up anim-delay-2">Sell to Nigerians</span>
          </span>
          <span class="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
            <span class="block motion-safe:animate-line-up anim-delay-3">
              living in
              <span
                class="bg-[linear-gradient(110deg,theme(colors.g.300)_42%,theme(colors.white)_50%,theme(colors.g.300)_58%)] bg-[length:250%_100%] bg-clip-text text-g-300 [-webkit-text-fill-color:transparent] motion-safe:animate-sheen anim-delay-13"
              >Nairobi</span>
            </span>
          </span>
        </p>
        <p class="mt-4 max-w-[410px] text-base leading-[1.55] text-nav-text motion-safe:animate-rise-in anim-delay-5">
          List your restaurant or foodstuff shop on Koko Market, inside the Kokosend app.
        </p>
        <AuthFeatureList
          class="mt-9"
          tone="dark"
          :enter-step="7"
        />
      </div>

      <AuthOrderToast class="mt-[46px] motion-safe:animate-toast-in anim-delay-12" />

      <p class="mt-[22px] text-caption leading-[normal] text-muted-dark motion-safe:animate-rise-in anim-delay-14">
        Free to join.
      </p>
    </div>
  </aside>
</template>
