import api from "./axios";

// export const fetchUsers = async () => {
//   const res = await api.get('/users');
export const fetchUsers = async (role?: string, search?: string) => {
  const params: Record<string, string> = {};
  if (role) params.role = role;
  if (search) params.search = search;
  const res = await api.get("/users", { params });
  return res.data;
};

export const deleteUser = async (id: string) => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};



// función para obtener el perfil del usuario actual
export const uploadAvatar = async (uri: string) => {
  const form = new FormData();
  form.append("image", {
    uri,
    type: "image/jpeg",
    name: "avatar.jpg",
  } as any);

  const res = await api.post("/users/avatar", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const uploadEggImage = async (
  tipo: "organico" | "granjaConvencional" | "librePastoreo",
  uri: string
) => {
  const form = new FormData();
  form.append("image", {
    uri,
    type: "image/jpeg",
    name: "egg.jpg",
  } as any);
  form.append("tipo", tipo);

  const res = await api.post("/users/egg-image", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};
