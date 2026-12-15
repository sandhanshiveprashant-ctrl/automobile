import { useState } from 'react';

/** Main image + thumbnails. */
export default function ImageGallery({ images = [], alt = '' }) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  return (
    <div>
      <div className="mb-3 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
        {current ? (
          <img src={current} alt={alt} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No image
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`View image ${i + 1}`}
              className={`h-16 w-20 overflow-hidden rounded-lg border-2 transition ${i === index
                  ? 'border-blue-600 dark:border-blue-400'
                  : 'border-transparent opacity-70 hover:opacity-100'
                }`}
            >
              <img src={src} alt={`${alt} ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
