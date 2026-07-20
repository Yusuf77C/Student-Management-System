function PageHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-3xl text-sm text-slate-500 sm:text-base">{subtitle}</p>}
    </div>
  );
}

export default PageHeader;
