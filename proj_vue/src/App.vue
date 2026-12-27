<template>
  <router-view />
  <ConfirmDialog />
  <Toaster position="bottom-right" rich-colors close-button :toast-options="{ duration: 2800 }" />
</template>

<script setup>
import { Toaster } from 'vue-sonner';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
</script>
