import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendApprovalMail = async (to: string, subject: string, html: string) => {
  try {
    await transporter.sendMail({
      from: `"Smart Student Hub" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Email error:", err);
  }
};

export const sendCertificateApprovalEmail = async (
  adminEmail: string,
  studentName: string,
  certificateTitle: string,
  approvalToken: string
) => {
  const subject = "Certificate Approval Required - Smart Student Hub";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Certificate Approval Required</h2>
      <p>Hello Admin,</p>
      <p>A new certificate has been uploaded and requires your approval:</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Student:</strong> ${studentName}</p>
        <p><strong>Certificate:</strong> ${certificateTitle}</p>
      </div>
      
      <div style="margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL}/admin/cert-approve?token=${approvalToken}" 
           style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Review Certificate
        </a>
      </div>
      
      <p>Best regards,<br>Smart Student Hub Team</p>
    </div>
  `;
  
  await sendApprovalMail(adminEmail, subject, html);
};

export const sendCertificateStatusEmail = async (
  studentEmail: string,
  studentName: string,
  certificateTitle: string,
  status: "approved" | "rejected",
  rejectionReason?: string
) => {
  const subject = `Certificate ${status === "approved" ? "Approved" : "Rejected"} - Smart Student Hub`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: ${status === "approved" ? "#10b981" : "#ef4444"};">
        Certificate ${status === "approved" ? "Approved" : "Rejected"}
      </h2>
      <p>Hello ${studentName},</p>
      <p>Your certificate "<strong>${certificateTitle}</strong>" has been ${status}.</p>
      
      ${status === "rejected" && rejectionReason ? `
        <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Reason for rejection:</strong></p>
          <p>${rejectionReason}</p>
        </div>
      ` : ""}
      
      ${status === "approved" ? `
        <p>Your certificate is now verified and will appear on your public portfolio.</p>
      ` : `
        <p>Please review the rejection reason and resubmit your certificate if needed.</p>
      `}
      
      <p>Best regards,<br>Smart Student Hub Team</p>
    </div>
  `;
  
  await sendApprovalMail(studentEmail, subject, html);
};
