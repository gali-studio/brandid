interface TypographyRendererProps {
  fontName?: string;
}

const weights = [
  { label: "Regular", value: 400 },
  { label: "Medium", value: 500 },
  { label: "Semibold", value: 600 },
  { label: "Bold", value: 700 },
];

const TypographyRenderer = ({ fontName = "Instrument Sans" }: TypographyRendererProps) => (
  <div className="space-y-6">
    <div>
      <p className="text-[11px] text-muted-foreground mb-1">Police principale — {fontName}</p>
      <p className="text-[32px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
        Aa Bb Cc Dd Ee Ff
      </p>
      <p className="text-[14px] text-muted-foreground mt-1">
        ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789
      </p>
    </div>
    <div className="grid grid-cols-4 gap-4 pt-4 border-t border-border">
      {weights.map((w) => (
        <div key={w.label}>
          <p className="text-[10px] text-muted-foreground mb-1">{w.label}</p>
          <p className="text-[20px] text-foreground" style={{ fontWeight: w.value }}>
            Brandid
          </p>
        </div>
      ))}
    </div>
  </div>
);

export default TypographyRenderer;
