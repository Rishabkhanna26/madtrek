"use client"
import './gallery.css';
import { useState } from 'react';
import Image from 'next/image';
export default function Gallery({ data }) {
    const images = data?.raw_gallery_images || [];

    const [selectedImage, setSelectedImage] = useState(null);

    const openImage = (src) => {
        setSelectedImage(src);
    };

    const closeImage = () => {
        setSelectedImage(null);
    };

    return (
        <>
            <div className='gallery-list'>
                {images.length > 0 ? (
                    images.map((item, index) => (
                        <div className='gallery-card' key={index}>
                            <div className='gallery-img-wrapper' onClick={() => openImage(item)}>
                                <Image height={400} width={400} src={item} alt={`Gallery image ${index + 1}`} />
                            </div>
                        </div>
                    ))
                ) : (
                    <p> </p>
                )}
            </div>

            {selectedImage && (
                <div className='image-popup-overlay' onClick={closeImage}>
                    <div className='image-popup' onClick={(e) => e.stopPropagation()}>
                        <button className='close-button' onClick={closeImage}>×</button>
                        <Image height={600} width={600} src={selectedImage} alt="Full screen" />
                    </div>
                </div>
            )}
        </>
    );
}
