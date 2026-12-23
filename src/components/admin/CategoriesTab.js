"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuEye, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { CATEGORY_ICONS, CategoryIcon } from "@/lib/icons";
import { Button, DataTable, Input, Modal } from "../ui";
import PageTitle from "./PageTitle";

function CategoryForm({ category, onSubmit }) {
  const [icon, setIcon] = useState(CATEGORY_ICONS[category.icon] ? category.icon : "box");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ id: category.id, name: new FormData(e.target).get("name").trim(), icon }); }}>
      <h2 className="mb-2.5 text-xl font-bold">{category.id ? "Edit" : "Add"} category</h2>
      <Input label="Name" name="name" required defaultValue={category.name || ""} />
      <div className="mb-1.5 text-[13px] font-semibold text-ink">Icon</div>
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.entries(CATEGORY_ICONS).map(([key, { label }]) => (
          <button type="button" key={key} title={label} aria-pressed={icon === key} onClick={() => setIcon(key)}
            className={`grid h-11 w-11 cursor-pointer place-items-center rounded-lg border text-xl ${icon === key ? "border-brand bg-brand text-white" : "border-line bg-surface text-brand"}`}>
            <CategoryIcon name={key} />
          </button>
        ))}
      </div>
      <Button variant="primary" full>Save</Button>
    </form>
  );
}

export default function CategoriesTab() {
  const { categories, products, saveCategory, deleteCategory, toast } = useShop();
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();
  const save = async (rec) => { const r = await saveCategory(rec); if (r.ok) { setEditing(null); toast("Category saved"); } };
  const remove = async (c) => {
    const n = products.filter((p) => p.cat === c.id).length;
    if (n) return confirm.notice("Can't delete this category", `"${c.name}" still has ${n} ${n === 1 ? "product" : "products"}. Move or delete them first.`);
    if (await confirm.delete(`Delete "${c.name}"?`, "This category will be removed. This cannot be undone.")) { const r = await deleteCategory(c.id); if (r.ok) toast("Category deleted"); }
  };

  const columns = [
    { key: "icon", header: "Icon", width: "70px", mobile: "hide", render: (c) => <span className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 text-xl text-brand"><CategoryIcon name={c.icon} /></span> },
    { key: "name", header: "Name", title: true, sortable: true, sortValue: (c) => c.name, render: (c) => <b className="text-heading">{c.name}</b> },
    { key: "count", header: "Products", align: "right", sortable: true, sortValue: (c) => products.filter((p) => p.cat === c.id).length, render: (c) => products.filter((p) => p.cat === c.id).length },
    {
      key: "actions", header: "", align: "right", nowrap: true,
      render: (c) => (
        <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button variant="outline" size="sm" icon={LuEye} onClick={() => router.push(`/admin/categories/${c.id}`)}>View</Button>
          <Button variant="outline" size="sm" icon={LuPencil} onClick={() => setEditing(c)}>Edit</Button>
          <Button variant="danger" size="sm" icon={LuTrash2} aria-label={`Delete ${c.name}`} onClick={() => remove(c)} />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageTitle action={<Button variant="primary" icon={LuPlus} onClick={() => setEditing({})}>Add category</Button>}>Categories</PageTitle>
      <DataTable columns={columns} rows={categories} paginate={false} onRowClick={(c) => router.push(`/admin/categories/${c.id}`)} empty="No categories yet." />
      <Modal open={!!editing} onClose={() => setEditing(null)}>
        {editing && <CategoryForm key={editing.id || "new"} category={editing} onSubmit={save} />}
      </Modal>
    </>
  );
}
