import './info.css';
import Image from 'next/image';
export default function Info() {
    return (
        <div className="info-container">
            <h2 className="info-title">About
                <span className="highlight">Us</span>
            </h2>
            <div className='info-content'>
                <div className='container'>
                    <div>
                        <Image height={260} width={400} src="/images/infoimg/aboutus_1-1-400x240.webp" alt="image" />
                    </div>
                    <div className='info-text'>
                        <h6>Why MadTrek ?</h6>
                        <p>We prefer to do things differently keeping in mind safety, comfort & pleasure of our trekkers at highest priority. We strongly believe in preserving the brilliance we proudly call our home & do not welcome anyone who litters around & doesn’t respect the notion of loving nature so it can love you back.</p>
                    </div>
                </div>
            </div>
            <div className='info-content'>
                <div className='container'>
                    <div>
                        <Image height={260} width={400} src="/images/infoimg/aboutus2-400x240.png.webp" alt="image" />
                    </div>
                    <div className='info-text'>
                        <h6>Exceptional Reviews</h6>
                        <p>We prefer to do things differently keeping in mind safety, comfort & pleasure of our trekkers at highest priority. We strongly believe in preserving the brilliance we proudly call our home & do not welcome anyone who litters around & doesn’t respect the notion of loving nature so it can love you back.</p>
                    </div>
                </div>
            </div>

            <div className='info-content'>
                <div className='container'>
                    <div>
                        <Image height={260} width={400} src="/images/infoimg/aboutus3-400x240.png.webp" alt="image" />
                    </div>
                    <div className='info-text'>
                        <h6>Highly Acclaimed Guides</h6>
                        <p>With more than 1,000 people joining our tours annually, we have a proven track record of providing quality trips that exceed our guests’ expectations. You can read reviews on Tripadvisor, Facebook, and on our website.</p>
                    </div>
                </div>
            </div>

        </div>
    );
}