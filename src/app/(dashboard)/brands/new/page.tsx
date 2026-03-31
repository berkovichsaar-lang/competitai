import Header from '@/components/layout/Header';
import BrandForm from '@/components/brands/BrandForm';

export default function NewBrandPage() {
  return (
    <>
      <Header
        title="הוספת מותג חדש"
        subtitle="הזן את פרטי המותג ואנחנו נמצא לך מתחרים"
      />
      <BrandForm />
    </>
  );
}
