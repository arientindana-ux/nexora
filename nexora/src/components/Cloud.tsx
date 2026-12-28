// Tanda NEXORA: awan datar satu warna, dengan mata berlubang.
export default function Cloud({ size = 24 }: { size?: number }) {
  return (
    <svg className="cloud" width={size} height={size * 0.7} viewBox="0 0 40 28" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M9 28a9 9 0 01-1.600-17.860A12 12 0 0130.300 9.030 9.500 9.500 0 0130.500 28zM15 15.500a1.900 2.500 0 100 5 1.900 2.500 0 000-5zM25 15.500a1.900 2.500 0 100 5 1.900 2.500 0 000-5z" />
    </svg>
  );
}
