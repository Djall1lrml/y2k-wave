import { createClient } from "@/lib/supabase/server";
import { updateWilaya } from "./actions";

type Wilaya = {
  code: number;
  name_en: string;
  name_ar: string;
  home_fee: number | null;
  desk_fee: number | null;
  estimated_days: string | null;
  is_delivery_enabled: boolean;
};

export default async function WilayasPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const supabase = createClient();
  const q = (searchParams.q ?? "").replace(/[,()%*]/g, "").trim();

  let query = supabase.from("wilayas").select("*").order("code");
  if (q) query = query.or(`name_en.ilike.%${q}%,name_ar.ilike.%${q}%`);
  const { data } = await query;
  const rows = (data ?? []) as Wilaya[];

  return (
    <>
      <div className="page-title">
        <h1>Delivery</h1>
      </div>
      {searchParams.error && <p className="notice error">{searchParams.error}</p>}
      {searchParams.saved && <p className="notice">Saved wilaya {searchParams.saved}.</p>}

      <form method="get" className="filters">
        <input name="q" placeholder="Search wilaya" defaultValue={q} />
        <button className="btn" type="submit">Search</button>
      </form>
      <p className="meta" style={{ marginBottom: 12 }}>
        Empty fee means not offered. Enabled wilayas appear in checkout. Changes apply to new orders only.
      </p>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th><th>Wilaya</th><th>Home fee</th><th>Desk fee</th><th>Days</th><th>Enabled</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((w) => {
              const formId = `w-${w.code}`;
              return (
                <tr key={w.code}>
                  <td>{w.code}</td>
                  <td>{w.name_en} <span className="meta">{w.name_ar}</span></td>
                  <td><input form={formId} name="home_fee" type="number" min="0" step="1" defaultValue={w.home_fee ?? ""} style={{ width: 110 }} /></td>
                  <td><input form={formId} name="desk_fee" type="number" min="0" step="1" defaultValue={w.desk_fee ?? ""} style={{ width: 110 }} /></td>
                  <td><input form={formId} name="estimated_days" defaultValue={w.estimated_days ?? ""} style={{ width: 100 }} /></td>
                  <td><input form={formId} type="checkbox" name="is_delivery_enabled" defaultChecked={w.is_delivery_enabled} /></td>
                  <td>
                    <form id={formId} action={updateWilaya}>
                      <input type="hidden" name="code" value={w.code} />
                      <input type="hidden" name="q" value={q} />
                      <button type="submit" className="btn ghost" style={{ padding: "6px 8px" }}>Save</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
