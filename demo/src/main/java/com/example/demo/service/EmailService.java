package com.example.demo.service;

import jakarta.mail.MessagingException;
import org.springframework.mail.SimpleMailMessage;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${sender.mail.remetente}")
    private String remetente;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void enviarCodigoRecuperacao(String destinatario, String nomeUsuario, String codigo) {
        try {
            MimeMessage mensagem = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensagem, true, "UTF-8");

            helper.setFrom(remetente);
            helper.setTo(destinatario);
            helper.setSubject("Sender — Seu código de verificação: " + codigo);

            String html = """
                <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border-radius: 16px; border: 1px solid #e5e7eb; background-color: #ffffff;">
                    <h2 style="color: #00BBB0; margin-bottom: 8px;">Sender</h2>
                    <p style="color: #111827; font-size: 16px;">Olá, <strong>%s</strong>!</p>
                    <p style="color: #4b5563; font-size: 14px; line-height: 1.5;">
                        Recebemos uma solicitação para redefinir a senha da sua conta. Use o código abaixo para continuar:
                    </p>
                    <div style="margin: 24px 0; padding: 16px; text-align: center; border-radius: 12px; background-color: #f3f4f6;">
                        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0B0B0B;">%s</span>
                    </div>
                    <p style="color: #6b7280; font-size: 12px;">
                        Este código expira em alguns minutos. Se você não solicitou essa alteração, ignore este e-mail.
                    </p>
                </div>
                """.formatted(nomeUsuario, codigo);

            helper.setText(html, true);
            mailSender.send(mensagem);

        } catch (MessagingException e) {
            throw new RuntimeException("Falha ao enviar o e-mail de verificação: " + e.getMessage());
        }
    }
    // Cadastro usa o mesmo remetente e JavaMailSender do serviço original.
    public void enviarCodigoCadastro(String destinatario, String codigo) {
        SimpleMailMessage mensagem = new SimpleMailMessage();
        mensagem.setFrom(remetente);
        mensagem.setTo(destinatario);
        mensagem.setSubject("Confirme seu e-mail no Sender");
        mensagem.setText("Seu código de confirmação é " + codigo + ". Ele é válido por 15 minutos.");
        mailSender.send(mensagem);
    }
}