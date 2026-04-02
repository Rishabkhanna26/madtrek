import { Suspense } from "react";
import Image from "next/image";
import "./about.css";
import ModalPopup from "../popup/page";


function AboutPageContent() {
  return (
    <>
      <ModalPopup />

      <div className="about-page">
        {/* ===== HERO SECTION ===== */}
        <section className="hero">
          <div className="hero-text">
            <p className="subheading">Out into the wild...</p>
            <h1>
              <span className="highlight">MADTREK</span> ADVENTURES
            </h1>
            <p>
              Himachal Pradesh is a dream come true trekking destination with an unparalleled beauty at par with any Switzerland & Newzealand of the world. And we at MadTrek consider it to be an utmost blessing, to be serving a trekkers desire in this heavenly abode. MadTrek is a team comprising of members who have madness, passion, wilderness & a whole lot of adventure instilled deep in their hearts. <br />
              <br />
              Like many others we at MadTrek cater to clients who wanderlust for a good time in Himachal Pradesh. We like all others provide the services of Paragliding, trekking, camping, adventure, meditation, bonfire, hiking, closer look at wildlife, fishing & being close to mountains..But all this comes only with a slight twist. The hungry team of MadTrek never let go a single chance of exploring something new and adventurous at every site they visit& make every experience an experience of a lifetime for the trekkers.
            </p>
          </div>

          <div className="hero-card">
            <h3>OUT IN THE WILD</h3>
            <div className="progress">
              <p>Tours</p>
              <div className="progress-bar">
                <div className="progress-fill blue" style={{ width: "90%" }}></div>
              </div>
            </div>
            <div className="progress">
              <p>Guest Reviews</p>
              <div className="progress-bar">
                <div className="progress-fill green" style={{ width: "95%" }}></div>
              </div>
            </div>
            <div className="progress">
              <p>Secure Payment</p>
              <div className="progress-bar">
                <div className="progress-fill red" style={{ width: "100%" }}></div>
              </div>
            </div>
            <div className="progress">
              <p>Award Winning</p>
              <div className="progress-bar">
                <div className="progress-fill blue" style={{ width: "85%" }}></div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== WHO WE ARE ===== */}
        <section className="who">
          <div className="who-we-are-content">
            <div className="who-header">
              <h2>
                WHO WE <span className="highlight">ARE !</span>
              </h2>
              <p>
                MadTrek Adventures is an Indian subcontinent adventure tour outfitter. Located in admist of Great Himalayan Range operates by an avid mountaineer, a mountain climber “Kailash Bhatia” and a nature lover, an adviser “Abhinav Verma” who operates all kind of ground operations. Both dedicated their entire life to explore the remote locations of the Great Himalayas through hiking and trekking.
              </p>
            </div>
            <div className="who-content">
              <div className="about-who-img-wrapper"
                style={{ background: `url("/images/about-img/backcountry-skiiing.jpg.webp") center/cover no-repeat`, }}>

              </div>
              <div className="who-boxes">
                <div className="about-info-card">
                  <div className="image-wrapper">
                    <Image
                      src="/images/about-img/trekking.png.webp"
                      alt=""
                      width={80}
                      height={80}
                    />
                  </div>
                  <div>
                    <h4>NON-TECHNICAL TREKKING</h4>
                    <p>
                      No use of any specialized equipment; good physical health is an
                      advantage.
                    </p>
                  </div>
                </div>
                <div className="about-info-card">
                  <div className="image-wrapper">
                    <Image
                      src="/images/about-img/climbing.png.webp"
                      alt=""
                      width={80}
                      height={80}
                    />
                  </div>
                  <div>
                    <h4>TECHNICAL MOUNTAIN CLIMBS</h4>
                    <p>
                      Use of specialized equipment is necessary as it is near
                      impossible to climb steep rocks or glaciers otherwise.
                    </p>
                  </div>
                </div>
                <div className="about-info-card">
                  <div className="image-wrapper">
                    <Image
                      src="/images/about-img/parachute.png.webp"
                      alt=""
                      width={80}
                      height={80}
                    />
                  </div>
                  <div>
                    <h4>OTHER ACTIVITIES</h4>
                    <p>
                      Other awesome adventure activities – water rafting, mountain
                      biking, tandem paragliding, rock climbing, etc.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== WHY MADTREK ===== */}
        <section className="why">
          <h2>
            WHY <span className="highlight">MADTREK ?</span>
          </h2>
          <p>
            We prefer doing things differently, keeping safety, comfort & pleasure
            of trekkers as our top priority. We strongly believe in preserving the
            natural beauty of the Himalayas while offering a mesmerizing
            experience that leaves trekkers spellbound.
          </p>

          <div className="why-cards">
            <div className="info-card">
              <Image
                src="/images/about-img/customer_reviews.png.webp"
                alt=""
                width={80}
                height={80}
              />
              <h4>EXCEPTIONAL GUEST REVIEWS</h4>
              <p>
                With 1000+ people joining our tours annually, we provide quality
                trips that exceed guest expectations.
              </p>
            </div>

            <div className="info-card">
              <Image
                src="/images/about-img/tour_guide.png.webp"
                alt=""
                width={80}
                height={80}
              />
              <h4>HIGHLY ACCLAIMED GUIDES</h4>
              <p>
                Our guides are the most important part of our success — trained,
                experienced, and guest-focused.
              </p>
            </div>

            <div className="info-card">
              <Image src="/images/about-img/top_notch_food.png.webp" alt="" width={80} height={80} />
              <h4>TOP-NOTCH MEALS AND GEAR</h4>
              <p>
                Guests travel with the best-in-class gear and enjoy meals prepared
                specially for their groups.
              </p>
            </div>
          </div>

          <button className="btn-quote">Get A Quote</button>
        </section>
      </div>
    </>
  );
}


export default function AboutUs() {
  return (
    <Suspense
      fallback={
        <div className="page-loader">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      }
    >
      <AboutPageContent />
    </Suspense>
  );
}
