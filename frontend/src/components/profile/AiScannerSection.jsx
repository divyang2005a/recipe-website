import React from 'react';
import {
  ShieldAlert, Save, Upload, Camera
} from 'lucide-react';


export default function AiScannerSection({ ctx }) {
  const {
    colors,
    currentScanResult,
    handleFoodImageUpload,
    handleSaveScanResult,
    handleScanWithHint,
    isScanningFood,
    scanHint,
    scanHistory,
    scanPreviewUrl,
    setScanHint
  } = ctx;

  return (
              <div 
                className="p-6 sm:p-8 rounded-2xl border shadow-md space-y-6 workout-glass"
              >
                <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: colors.cardBorder }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: colors.primary }}>
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight" style={{ color: colors.text }}>
                        AI Food Image Scanner
                      </h2>
                      <p className="text-xs" style={{ color: colors.secondaryText }}>
                        Upload a meal photo to identify possible dishes, ingredients & estimated nutrition
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mandatory Allergen Disclaimer */}
                <div className="p-3.5 rounded-2xl bg-[#EAA52C]/10 dark:bg-[#EAA52C]/10 border border-[#7B9DA5]/30 dark:border-[#EAA52C]/30 text-xs flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C] shrink-0 mt-0.5" />
                  <p className="text-[#B84F48] dark:text-[#E07A73] font-medium">
                    <strong>Safety Notice:</strong> Image-based nutrition values are <strong>estimates</strong>. An image scan <strong>cannot verify hidden allergens</strong>. Always verify actual ingredients before eating.
                  </p>
                </div>

                {/* Upload & Dish Hint Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label 
                    className="p-6 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] transition-all space-y-2 workout-glass-soft"
                  >
                    <Upload className="w-8 h-8 text-[#7B9DA5] dark:text-[#EAA52C]" />
                    <span className="text-xs font-bold" style={{ color: colors.text }}>Upload or Capture Meal Photo</span>
                    <span className="text-[10px] text-[#1A3544] dark:text-[#C2D4D3]">Supports JPG, PNG, WebP</span>
                    <input type="file" accept="image/*" onChange={handleFoodImageUpload} className="hidden" />
                  </label>

                  <form onSubmit={handleScanWithHint} className="p-5 rounded-2xl border space-y-3 flex flex-col justify-center workout-glass-soft">
                    <label className="text-xs font-bold" style={{ color: colors.text }}>Optional Dish Name / Hint</label>
                    <input
                      type="text"
                      value={scanHint}
                      onChange={e => setScanHint(e.target.value)}
                      placeholder="e.g. Paneer Tikka, Grilled Chicken..."
                      className="p-2.5 text-xs rounded-xl border focus:outline-none workout-glass" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                    />
                    <button
                      type="submit"
                      disabled={isScanningFood}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm active:scale-95 disabled:opacity-50"
                      style={{ backgroundColor: colors.primary }}
                    >
                      {isScanningFood ? 'Scanning Dish...' : '🔍 Analyze Meal'}
                    </button>
                  </form>
                </div>

                {/* Current Scan Result */}
                {currentScanResult && (
                  <div className="p-5 rounded-2xl border space-y-4 workout-glass-soft">
                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      {scanPreviewUrl && (
                        <img src={scanPreviewUrl} alt="Scanned meal" className="w-28 h-28 rounded-xl object-cover shrink-0 border" />
                      )}
                      <div className="space-y-2 flex-grow">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-black" style={{ color: colors.text }}>{currentScanResult.identifiedDish}</h3>
                          <button
                            type="button"
                            onClick={handleSaveScanResult}
                            className="px-3 py-1 rounded-xl text-xs font-bold text-white"
                            style={{ backgroundColor: colors.primary }}
                          >
                            Save Scan
                          </button>
                        </div>
                        <p className="text-[11px] font-bold text-amber-500">
                          Estimated: {currentScanResult.estimatedNutrition.calories} • Pro: {currentScanResult.estimatedNutrition.protein} • Carbs: {currentScanResult.estimatedNutrition.carbs} • Fat: {currentScanResult.estimatedNutrition.fat}
                        </p>
                        <p className="text-xs" style={{ color: colors.secondaryText }}>
                          <strong>Possible Ingredients:</strong> {currentScanResult.possibleIngredients.join(', ')}
                        </p>
                        <p className="text-[11px] text-[#7B9DA5] dark:text-[#EAA52C] font-semibold">{currentScanResult.allergenWarning}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Saved Scan History */}
                {scanHistory.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase font-mono text-[#1A3544] dark:text-[#C2D4D3]">Saved Scan History</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {scanHistory.map(s => (
                        <div key={s.id} className="p-3 rounded-xl border text-xs flex justify-between items-center workout-glass-soft">
                          <div>
                            <p className="font-bold" style={{ color: colors.text }}>{s.identifiedDish}</p>
                            <span className="text-[10px] text-[#1A3544] dark:text-[#C2D4D3]">{s.scannedAt}</span>
                          </div>
                          <span className="text-[10px] font-mono text-amber-500 font-bold">{s.estimatedNutrition.calories}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
  );
}
