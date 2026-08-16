import Navbar from "./components/layout/Navbar";
import Hero from "./components/home/Hero";
import Featured from "./components/home/Featured";
import Categories from "./components/home/categories";
import ProductShowcase from "./components/home/productshowcase";
import About from "./components/home/About";
import Newsletter from "./components/home/Newsletter";
import Footer from "./components/home/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Featured />
      <Categories />
      <ProductShowcase />
      <About />
      <Newsletter />
      <Footer />
    </>
  );
}