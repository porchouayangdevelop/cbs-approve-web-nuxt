// server/api/subscribe.post.ts
export default defineEventHandler(async (event) => {
  const { email, firstName } = await readBody(event);
  const { contacts } = useResend();

  const { data, error } = await contacts.create({
    audience_id: "",
    email: "",
    first_name: "",
    last_name: "",
    unsubscribed: false,
  });

  if (error) throw createError({ status: 400, message: error.message });
  return data;
});
