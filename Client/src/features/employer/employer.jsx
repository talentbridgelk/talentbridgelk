export default function EmployerDashboard() {
  return (
    <div className="min-h-screen bg-[#0b0b14] text-white">
      <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
        {/* Dashboard Header */}
        <section className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Employer recruitment dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your published vacancies, review candidate CVs, and update
            shortlist decisions.
          </p>
        </section>
      </main>
    </div>
  );
}
