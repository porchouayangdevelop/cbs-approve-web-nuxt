import { Resend } from "resend";

export default defineEventHandler(async () => {
  const { emails } = useResend();

  const config = useRuntimeConfig();
  const apiKey = config.resendApiKey;

  const resend = new Resend(apiKey);

  // const body = await readBody(event);

  const result = await emails.send({
    from: "Core Banking <onboarding@resend.dev>",
    to: ["porchouayang2016@gmail.com"],
    subject: "Approval Your signup account",
    text: "send from core banking teams",
    html: "<strong>ຂັ້ນຕອນການອະນຸມັດບັນຊີຫຼັງຈາກການລົງທະບຽນ, ບັນຊີຂອງທ່ານຈະຖືກກວດສອບໂດຍຜູ້ເບິ່ງແຍງລະບົບຂອງພວກເຮົາ.ທ່ານຈະໄດ້ຮັບການແຈ້ງເຕືອນທາງອີເມລ໌ເມື່ອບັນຊີຂອງທ່ານໄດ້ຮັບການອະນຸມັດ ແລະພ້ອມນຳໃຊ້ແລ້ວ.</strong>",
  });

  return { email: "sent", result };
});
