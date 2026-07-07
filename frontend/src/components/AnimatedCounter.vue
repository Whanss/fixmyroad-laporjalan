<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number | string
    duration?: number
    prefix?: string
    suffix?: string
  }>(),
  { duration: 1500 }
)

const displayValue = ref(0)
const elRef = ref<HTMLSpanElement | null>(null)
const hasAnimated = ref(false)
let observer: IntersectionObserver | null = null
let animationFrameId: number | null = null

const targetValue = computed(() => {
  const parsed = typeof props.value === 'string' ? parseFloat(props.value) : props.value
  return isNaN(parsed) ? 0 : parsed
})

const isDecimal = computed(() => !Number.isInteger(targetValue.value))

const formattedValue = computed(() => {
  if (isDecimal.value) {
    return displayValue.value.toFixed(1)
  }
  return Math.round(displayValue.value).toLocaleString('id-ID')
})

function animate() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }

  const target = targetValue.value
  if (target === 0) {
    displayValue.value = 0
    return
  }

  const startTime = performance.now()
  const startValue = 0

  function step(currentTime: number) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / props.duration, 1)

    // Ease-out cubic for smooth deceleration
    const easedProgress = 1 - Math.pow(1 - progress, 3)
    displayValue.value = startValue + (target - startValue) * easedProgress

    if (progress < 1) {
      animationFrameId = requestAnimationFrame(step)
    } else {
      displayValue.value = target
      animationFrameId = null
    }
  }

  animationFrameId = requestAnimationFrame(step)
}

onMounted(() => {
  if (!elRef.value) return

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !hasAnimated.value) {
          hasAnimated.value = true
          animate()
        }
      }
    },
    { threshold: 0.2 }
  )

  observer.observe(elRef.value)
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
})

// Re-animate when value changes after initial animation
watch(targetValue, () => {
  if (hasAnimated.value) {
    animate()
  }
})
</script>

<template>
  <span ref="elRef">{{ props.prefix }}{{ formattedValue }}{{ props.suffix }}</span>
</template>
