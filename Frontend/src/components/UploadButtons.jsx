function UploadButtons({ onImage, onPdf, onCamera }) {
  return (
    <div className="glass-card neon-frame grid grid-cols-1 gap-2 rounded-2xl p-3 sm:grid-cols-2 md:grid-cols-3">
      <label className="neo-btn flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-center text-sm md:text-base">
        📷 Upload Image
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onImage(e.target.files[0])}
        />
      </label>

      <label className="neo-btn flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-center text-sm md:text-base">
        📘 Upload PDF
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onPdf(e.target.files[0])}
        />
      </label>

      <label className="neo-btn flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-center text-sm md:text-base">
        🎥 Live Camera Solve
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onCamera(e.target.files[0])}
        />
      </label>
    </div>
  );
}

export default UploadButtons;
