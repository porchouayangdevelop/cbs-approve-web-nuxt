<script setup lang="ts">
import { ref } from "vue";
import { Carousel, Navigation, Slide } from "vue3-carousel";
import "vue3-carousel/carousel.css";

const currentSlide = ref(0);

const slideTo = (nextSlide: any) => (currentSlide.value = nextSlide);

const galleryConfig = {
  itemsToShow: 1,
  wrapAround: true,
  mouseDrag: false,
  touchDrag: false,
  height: 320,
};

const thumbnailsConfig = {
  autoplay: "3000",
  height: 80,
  itemsToShow: 6,
  wrapAround: true,
  touchDrag: false,
  snapAlign: "center-even",
  clamp: true,
  gap: 5,
  itemsToScroll: 2,
  i18n: {},
};

const images = Array.from({ length: 10 }, (_, index) => ({
  id: index + 1,
  url: `https://picsum.photos/seed/${Math.random()}/800/600`,
}));
</script>

<template>
  <div>
    <Carousel v-bind="galleryConfig" v-model="currentSlide" id="gallery">
      <Slide v-for="image in images" :key="image.id">
        <img :src="image.url" alt="Thumbnail image" class="gallery-image" />
      </Slide>
    </Carousel>

    <Carousel v-bind="thumbnailsConfig" v-model="currentSlide" id="thumbnails">
      <Slide v-for="image in images" :key="image.id">
        <template #default="{ currentIndex, isActive }">
          <div :class="['thumbnail', { 'is-active': isActive }]" @click="slideTo(currentIndex)">
            <img :src="image.url" alt="Thumbnail image" class="thumbnail-image" />
          </div>
        </template>
      </Slide>
      <template #addons>
        <Navigation />
      </template>
    </Carousel>
  </div>
</template>

<style lang="css" scoped>
:root {
  background-color: #242424;
}

.carousel {
  --vc-nav-background: rgba(255, 255, 255, 0.7);
  --vc-nav-border-radius: 100%;
}

img {
  border-radius: 8px;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-image {
  border-radius: 16px;
}

#thumbnails {
  margin-top: 10px;
}

.thumbnail {
  height: 100%;
  width: 100%;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.3s ease-in-out;
}

.thumbnail.is-active,
.thumbnail:hover {
  opacity: 1;
}
</style>
