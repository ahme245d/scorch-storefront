import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="wrap py-24">
      <p className="eyebrow text-ink/50">404</p>
      <h1 className="mt-3 text-[18vw] leading-[0.80] tracking-tightest sm:text-[96px]">
        Burnt
        <br />
        page.
      </h1>
      <p className="mt-4 max-w-[36ch] text-[15px] text-ink/60">
        This link does not lead anywhere. The sauce, however, does.
      </p>
      <Link to="/shop" className="btn-solid mt-6">
        Shop the line
      </Link>
    </div>
  );
}
