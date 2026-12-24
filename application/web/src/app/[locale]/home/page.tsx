import {getContent} from '@/content/server';
import {prepareLocale} from "@/i18n/server";
import HeroSection from "@/components/home/HeroSection";
import CategorySection from "@/components/home/CategorySection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import AboutPreview from "@/components/home/AboutPreview";
import CustomOrdersSection from "@/components/home/CustomOrdersSection";
import GallerySection from "@/components/home/GallerySection";



export default async function HomePage({params}: {params: Promise<{locale: string}>}) {
  const locale = await prepareLocale(params);
  const data = await getContent(locale);
  return (
    <main>
      <HeroSection />
      <GallerySection items={data.gallery} />
      <CategorySection categories={data.categories} />
      <FeaturedProducts products={data.products.filter(p => p.featured)} />
      <AboutPreview />
      <CustomOrdersSection />
    </main>
  );
}
