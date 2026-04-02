
import { getAllStructuredTourData } from './home-components/sqdata/getData';
import Header from './home-components/header/page';
import Partners from './home-components/partner/page';
import PopularTreks from './home-components/poptrek/page';
import Poppackage from './home-components/poppackage/page';
import PopularDestinations from './home-components/popdestinations/page';
import Info from './home-components/info/page';
import Travelarticles from './home-components/travelArticle/page';
import WhyUs from './home-components/whyus/page';
import ModalPopup from './popup/page';
import { FaPhoneAlt, FaWhatsapp, FaShare } from "react-icons/fa";
// import { usePathname, useSearchParams } from "next/navigation";


export default async function HomePage() {
  //   const pathname = usePathname();          // /products/iphone
  // const searchParams = useSearchParams();  // ?color=black

  // const fullUrl = `${pathname}?${searchParams.toString()}`;
  //   console.log("Full URL:", fullUrl);
  const data = await getAllStructuredTourData();
  const shareUrl = "https://madtrek.com";
  return (
    <section>
      <Header />
      <div className="main-container">
        <PopularTreks data={data} />
        <Poppackage data={data} />
        <PopularDestinations data={data} />
        <Info />
        <Travelarticles />
        <Partners />
        <WhyUs />
        <ModalPopup />
        <div className="mt_whatsapp_icon_wrapper">

          {/* Call */}
          <a href="tel:7009006585" aria-label="Call">
            <span className="phone_icon">
              <FaPhoneAlt />
            </span>
          </a>

          {/* WhatsApp Chat */}
          <a
            href="https://wa.me/7009006585"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
          >
            <span className="whatsapp-op">
              <FaWhatsapp />
            </span>
          </a>

          {/* Share */}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share"
          >
            <span className="share_icon">
              <FaShare />
            </span>
          </a>

          {/* Optional Labels */}
        </div>
      </div>
    </section>
  );
}
