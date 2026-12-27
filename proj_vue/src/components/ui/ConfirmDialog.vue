<template>
  <Transition
    enter-active-class="transition-opacity duration-150"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-150"
    leave-to-class="opacity-0"
  >
    <div v-if="confirmState.open" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="resolveConfirm(false)" />
      <div class="relative w-full max-w-[420px] bg-white rounded-2xl border border-border shadow-xl p-5">
        <div class="flex items-start gap-3">
          <div
            class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            :class="confirmState.danger ? 'bg-red-50 text-red-500' : 'bg-primary/10 text-primary'"
          >
            <AlertTriangle v-if="confirmState.danger" :size="18" />
            <HelpCircle v-else :size="18" />
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="text-base font-bold text-foreground">{{ confirmState.title }}</h3>
            <p v-if="confirmState.description" class="text-sm text-muted-foreground mt-1 leading-relaxed break-words">
              {{ confirmState.description }}
            </p>
          </div>
          <button type="button" class="text-muted-foreground hover:text-foreground shrink-0" @click="resolveConfirm(false)">
            <X :size="16" />
          </button>
        </div>
        <div class="flex gap-2.5 mt-5">
          <button
            type="button"
            class="flex-1 h-10 rounded-xl border border-border text-sm text-foreground hover:bg-muted/50 transition-colors"
            @click="resolveConfirm(false)"
          >
            {{ confirmState.cancelText }}
          </button>
          <button
            type="button"
            class="flex-1 h-10 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
            :class="confirmState.danger ? 'bg-red-500' : 'bg-primary'"
            @click="resolveConfirm(true)"
          >
            {{ confirmState.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { AlertTriangle, HelpCircle, X } from 'lucide-vue-next';
import { confirmState, resolveConfirm } from '@/services/confirm';
</script>
