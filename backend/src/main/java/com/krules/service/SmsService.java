package com.krules.service;

import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.extern.slf4j.Slf4j;

import org.apache.http.HttpEntity;
import org.apache.http.HttpResponse;
import org.apache.http.client.HttpClient;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.entity.ContentType;
import org.apache.http.entity.mime.HttpMultipartMode;
import org.apache.http.entity.mime.MultipartEntityBuilder;
import org.apache.http.impl.client.HttpClients;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.Charset;
import java.util.HashMap;
import java.util.Map;

/**
 * 알리고(Aligo) 문자 발송 서비스.
 * - Bereth 프로젝트의 SMSServiceImpl 로직을 이식.
 */
@Slf4j
@Service
public class SmsService {

    @Value("${aligo.user-id}")
    private String userId;

    @Value("${aligo.api-key}")
    private String apiKey;

    @Value("${aligo.sender}")
    private String sender;

    public Map<String, Object> send(String receiver, String message, String title) {
        try {
            String smsUrl = "https://apis.aligo.in/send/";
            String encodingType = "utf-8";
            String boundary = "____krules_boundary____";

            Map<String, String> sms = new HashMap<>();
            sms.put("user_id", userId);
            sms.put("key", apiKey);
            sms.put("msg", message);
            sms.put("receiver", receiver);
            sms.put("sender", sender);
            sms.put("title", title == null ? "Krules" : title);
            sms.put("testmode_yn", "N");

            MultipartEntityBuilder builder = MultipartEntityBuilder.create();
            builder.setBoundary(boundary);
            builder.setMode(HttpMultipartMode.BROWSER_COMPATIBLE);
            builder.setCharset(Charset.forName(encodingType));

            for (Map.Entry<String, String> entry : sms.entrySet()) {
                builder.addTextBody(entry.getKey(), entry.getValue(),
                        ContentType.create("Multipart/related", encodingType));
            }

            HttpEntity entity = builder.build();
            HttpClient client = HttpClients.createDefault();
            HttpPost post = new HttpPost(smsUrl);
            post.setEntity(entity);
            HttpResponse res = client.execute(post);

            StringBuilder result = new StringBuilder();
            if (res != null) {
                try (BufferedReader in = new BufferedReader(
                        new InputStreamReader(res.getEntity().getContent(), encodingType))) {
                    String buffer;
                    while ((buffer = in.readLine()) != null) {
                        result.append(buffer);
                    }
                }
            }

            ObjectMapper mapper = new ObjectMapper();
            @SuppressWarnings("unchecked")
            Map<String, Object> resultMap = mapper.readValue(result.toString(), Map.class);
            log.info("Aligo SMS 전송 결과: {}", resultMap);
            return resultMap;
        } catch (Exception e) {
            log.error("Aligo SMS 전송 실패", e);
            Map<String, Object> err = new HashMap<>();
            err.put("result_code", "-99");
            err.put("message", e.getMessage());
            return err;
        }
    }
}
