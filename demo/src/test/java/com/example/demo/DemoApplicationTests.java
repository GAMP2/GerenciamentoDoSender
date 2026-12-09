package com.example.demo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import javax.sql.DataSource;
import java.sql.Connection;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Sem Profiles: os testes sempre sobrescrevem o destino com o MySQL isolado.
@SpringBootTest(properties = {
        "spring.config.import=",
        "spring.jpa.hibernate.ddl-auto=update",
        "spring.datasource.url=jdbc:mysql://127.0.0.1:3308/sender_testes?connectionTimeZone=UTC",
        "spring.datasource.username=${MYSQL_TEST_USER}",
        "spring.datasource.password=${MYSQL_TEST_PASSWORD}",
        "spring.datasource.hikari.data-source-properties.sslMode=DISABLED"
})
class DemoApplicationTests {

    @Autowired
    private DataSource banco;

    @Test
    void contextLoads() {
    }

    @Test
    void utilizaMySqlLocalIsolado() throws Exception {
        try (Connection conexao = banco.getConnection()) {
            assertEquals("sender_testes", conexao.getCatalog());
            assertTrue(conexao.getMetaData().getURL().startsWith("jdbc:mysql://127.0.0.1:3308/sender_testes?"));
            assertTrue(conexao.getMetaData().getDriverName().contains("MySQL"));
        }
    }
}
