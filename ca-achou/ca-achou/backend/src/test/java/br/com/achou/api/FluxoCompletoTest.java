package br.com.achou.api;

import br.com.achou.api.domain.Usuario;
import br.com.achou.api.service.EmailService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:achou-test;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
@AutoConfigureMockMvc
class FluxoCompletoTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;
    @Autowired JdbcTemplate jdbc;
    @MockitoBean EmailService email;

    private JsonNode chamar(HttpMethod m, String url, String token, Object corpo, int esperado) throws Exception {
        var b = request(m, url);
        if (token != null) b.header("Authorization", "Bearer " + token);
        if (corpo != null) b.contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsString(corpo));
        String res = mvc.perform(b).andExpect(status().is(esperado)).andReturn()
                .getResponse().getContentAsString(StandardCharsets.UTF_8);
        return res.isBlank() ? null : om.readTree(res);
    }

    private String cadastrar(String rm, String nome) throws Exception {
        JsonNode r = chamar(HttpMethod.POST, "/api/auth/cadastro", null, Map.of(
                "nome", nome, "sobrenome", "Souza", "rm", rm, "email", nome.toLowerCase() + "@exemplo.com",
                "curso", "Desenvolvimento de Sistemas", "ano", 2, "turno", "TARDE", "senha", "segredo123"), 201);
        return r.get("token").asText();
    }

    @Test
    void cadastroLoginPublicacaoFiltrosEComentarios() throws Exception {
        String tokenAna = cadastrar("12345", "Ana");
        String tokenLeo = cadastrar("54321", "Leo");

        // RM duplicado e senha errada
        chamar(HttpMethod.POST, "/api/auth/cadastro", null, Map.of(
                "nome", "X", "sobrenome", "Y", "rm", "12345", "email", "x@y.com",
                "curso", "Informática", "ano", 1, "turno", "MANHA", "senha", "segredo123"), 409);
        chamar(HttpMethod.POST, "/api/auth/login", null, Map.of("rm", "12345", "senha", "errada"), 401);
        JsonNode login = chamar(HttpMethod.POST, "/api/auth/login", null, Map.of("rm", "12345", "senha", "segredo123"), 200);
        assertEquals("Ana Souza", login.get("usuario").get("nomeCompleto").asText());
        assertEquals("TARDE", login.get("usuario").get("turno").asText());

        // sem token = 401
        chamar(HttpMethod.GET, "/api/publicacoes", null, null, 401);

        // publicação com categoria/subtipo
        JsonNode pub = chamar(HttpMethod.POST, "/api/publicacoes", tokenAna, Map.of(
                "tipo", "PERDI", "titulo", "Fone bluetooth preto", "descricao", "Caixinha com adesivo",
                "categoria", "ELETRONICOS", "subcategoria", "Fones de ouvido", "local", "Quadra"), 201);
        long id = pub.get("id").asLong();

        // subtipo inválido para a categoria
        chamar(HttpMethod.POST, "/api/publicacoes", tokenAna, Map.of(
                "tipo", "PERDI", "titulo", "Algo", "categoria", "ACESSORIOS", "subcategoria", "Celular",
                "local", "Pátio"), 400);

        // upload de foto (assinatura PNG) e rejeição de arquivo que não é imagem
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};
        String resp = mvc.perform(request(HttpMethod.PUT, "/api/publicacoes/" + id + "/foto")
                        .header("Authorization", "Bearer " + tokenAna)
                        .contentType(MediaType.IMAGE_PNG).content(png))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        String fotoUrl = om.readTree(resp).get("fotoUrl").asText();
        assertTrue(fotoUrl.startsWith("/api/arquivos/"));
        // a foto é guardada no banco e devolvida byte a byte para qualquer usuário logado
        byte[] baixada = mvc.perform(request(HttpMethod.GET, fotoUrl).header("Authorization", "Bearer " + tokenLeo))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
        assertArrayEquals(png, baixada);
        chamar(HttpMethod.GET, "/api/arquivos/00000000-0000-0000-0000-000000000000.png", tokenLeo, null, 404);
        mvc.perform(request(HttpMethod.PUT, "/api/publicacoes/" + id + "/foto")
                        .header("Authorization", "Bearer " + tokenAna)
                        .contentType(MediaType.APPLICATION_OCTET_STREAM).content("texto".getBytes()))
                .andExpect(status().isBadRequest());

        // filtros
        assertEquals(1, chamar(HttpMethod.GET, "/api/publicacoes?categoria=ELETRONICOS", tokenLeo, null, 200).get("total").asInt());
        assertEquals(1, chamar(HttpMethod.GET, "/api/publicacoes?categoria=ELETRONICOS&subcategoria=Fones de ouvido", tokenLeo, null, 200).get("total").asInt());
        assertEquals(0, chamar(HttpMethod.GET, "/api/publicacoes?categoria=ACESSORIOS", tokenLeo, null, 200).get("total").asInt());
        assertEquals(1, chamar(HttpMethod.GET, "/api/publicacoes?q=bluetooth", tokenLeo, null, 200).get("total").asInt());
        assertEquals(0, chamar(HttpMethod.GET, "/api/publicacoes?q=%", tokenLeo, null, 200).get("total").asInt());
        assertEquals(0, chamar(HttpMethod.GET, "/api/publicacoes?minhas=true", tokenLeo, null, 200).get("total").asInt());

        // comentários
        chamar(HttpMethod.POST, "/api/publicacoes/" + id + "/comentarios", tokenLeo, Map.of("texto", "Vi na quadra!"), 201);
        assertEquals(1, chamar(HttpMethod.GET, "/api/publicacoes/" + id + "/comentarios", tokenAna, null, 200).size());
        assertEquals(1, chamar(HttpMethod.GET, "/api/publicacoes?categoria=ELETRONICOS", tokenAna, null, 200)
                .get("itens").get(0).get("comentarios").asInt());

        // só o autor altera
        chamar(HttpMethod.PATCH, "/api/publicacoes/" + id + "/devolvido", tokenLeo, null, 403);
        assertTrue(chamar(HttpMethod.PATCH, "/api/publicacoes/" + id + "/devolvido", tokenAna, null, 200).get("devolvido").asBoolean());
        chamar(HttpMethod.DELETE, "/api/publicacoes/" + id, tokenLeo, null, 403);
        chamar(HttpMethod.DELETE, "/api/publicacoes/" + id, tokenAna, null, 204);
    }

    @Test
    void turnoNoCadastroEEdicaoDoPerfil() throws Exception {
        Map<String, Object> base = Map.of(
                "nome", "Caio", "sobrenome", "Souza", "rm", "77777", "email", "caio@exemplo.com",
                "curso", "Desenvolvimento de Sistemas", "ano", 3, "senha", "segredo123");

        // sem turno e com turno inexistente: recusado
        chamar(HttpMethod.POST, "/api/auth/cadastro", null, base, 400);
        var invalido = new java.util.HashMap<>(base);
        invalido.put("turno", "MADRUGADA");
        chamar(HttpMethod.POST, "/api/auth/cadastro", null, invalido, 400);

        // o turno Integral e o 4º ano foram removidos do projeto
        var integral = new java.util.HashMap<>(base);
        integral.put("turno", "INTEGRAL");
        chamar(HttpMethod.POST, "/api/auth/cadastro", null, integral, 400);
        var quartoAno = new java.util.HashMap<>(base);
        quartoAno.put("turno", "MANHA");
        quartoAno.put("ano", 4);
        chamar(HttpMethod.POST, "/api/auth/cadastro", null, quartoAno, 400);

        // cadastro com turno devolve o turno e o rótulo
        var valido = new java.util.HashMap<>(base);
        valido.put("turno", "MANHA");
        JsonNode cadastro = chamar(HttpMethod.POST, "/api/auth/cadastro", null, valido, 201);
        String token = cadastro.get("token").asText();
        assertEquals("MANHA", cadastro.get("usuario").get("turno").asText());
        assertEquals("Manhã", cadastro.get("usuario").get("turnoRotulo").asText());

        // edição do perfil exige turno e persiste a troca
        Map<String, Object> perfil = Map.of("nome", "Caio", "sobrenome", "Souza", "email", "caio@exemplo.com",
                "curso", "Desenvolvimento de Sistemas", "ano", 3);
        chamar(HttpMethod.PUT, "/api/me", token, perfil, 400);
        var perfilQuartoAno = new java.util.HashMap<>(perfil);
        perfilQuartoAno.put("turno", "NOITE");
        perfilQuartoAno.put("ano", 4);
        chamar(HttpMethod.PUT, "/api/me", token, perfilQuartoAno, 400);

        var comNoite = new java.util.HashMap<>(perfil);
        comNoite.put("turno", "NOITE");
        assertEquals("NOITE", chamar(HttpMethod.PUT, "/api/me", token, comNoite, 200).get("turno").asText());
        JsonNode me = chamar(HttpMethod.GET, "/api/me", token, null, 200);
        assertEquals("NOITE", me.get("turno").asText());
        assertEquals("Noite", me.get("turnoRotulo").asText());
    }

    @Test
    void contaAntigaComTurnoIntegralAindaEntra() throws Exception {
        cadastrar("88881", "Gabi");
        // simula uma conta criada antes da remoção do turno Integral
        jdbc.update("update usuarios set turno = 'INTEGRAL' where rm = ?", "88881");

        JsonNode login = chamar(HttpMethod.POST, "/api/auth/login", null, Map.of("rm", "88881", "senha", "segredo123"), 200);
        assertTrue(login.get("usuario").get("turno").isNull());
        String token = login.get("token").asText();

        // ao salvar o perfil a pessoa escolhe um turno válido
        Map<String, Object> perfil = Map.of("nome", "Gabi", "sobrenome", "Souza", "email", "gabi@exemplo.com",
                "curso", "Desenvolvimento de Sistemas", "ano", 2, "turno", "TARDE");
        assertEquals("TARDE", chamar(HttpMethod.PUT, "/api/me", token, perfil, 200).get("turno").asText());
    }

    @Test
    void conversaEntreQuemPerdeuEQuemAchou() throws Exception {
        String tokenDora = cadastrar("66001", "Dora");   // perdeu o item
        String tokenEnzo = cadastrar("66002", "Enzo");   // achou o item
        String tokenFabi = cadastrar("66003", "Fabi");   // de fora da conversa

        long pub = chamar(HttpMethod.POST, "/api/publicacoes", tokenDora, Map.of(
                "tipo", "PERDI", "titulo", "Garrafa azul", "categoria", "GARRAFAS_MARMITAS",
                "local", "Cantina"), 201).get("id").asLong();

        // não existe conversa ainda e ninguém tem mensagens novas
        assertEquals(0, chamar(HttpMethod.GET, "/api/conversas", tokenEnzo, null, 200).size());
        assertEquals(0, chamar(HttpMethod.GET, "/api/conversas/nao-lidas", tokenDora, null, 200).get("total").asInt());

        // não dá para conversar consigo mesmo nem sobre publicação inexistente
        chamar(HttpMethod.POST, "/api/conversas", tokenDora, Map.of("publicacaoId", pub), 400);
        chamar(HttpMethod.POST, "/api/conversas", tokenEnzo, Map.of("publicacaoId", 999999), 404);
        chamar(HttpMethod.POST, "/api/conversas", tokenEnzo, Map.of(), 400);

        // Enzo abre a conversa com a primeira mensagem; abrir de novo reaproveita a mesma conversa
        JsonNode conversa = chamar(HttpMethod.POST, "/api/conversas", tokenEnzo,
                Map.of("publicacaoId", pub, "texto", "Achei sua garrafa na cantina!"), 200);
        long cid = conversa.get("id").asLong();
        assertEquals("Dora Souza", conversa.get("outro").get("nomeCompleto").asText());
        assertFalse(conversa.get("outro").has("rm"));
        assertFalse(conversa.get("publicacao").get("minha").asBoolean());
        assertTrue(conversa.get("ultimaMinha").asBoolean());
        assertEquals(cid, chamar(HttpMethod.POST, "/api/conversas", tokenEnzo, Map.of("publicacaoId", pub), 200).get("id").asLong());
        assertEquals(1, chamar(HttpMethod.GET, "/api/conversas", tokenEnzo, null, 200).size());

        // Dora vê a conversa na lista, com 1 mensagem não lida
        JsonNode listaDora = chamar(HttpMethod.GET, "/api/conversas", tokenDora, null, 200);
        assertEquals(1, listaDora.size());
        assertEquals("Enzo Souza", listaDora.get(0).get("outro").get("nomeCompleto").asText());
        assertTrue(listaDora.get(0).get("publicacao").get("minha").asBoolean());
        assertEquals(1, listaDora.get(0).get("naoLidas").asInt());
        assertEquals("Achei sua garrafa na cantina!", listaDora.get(0).get("ultimaMensagem").asText());
        assertEquals(1, chamar(HttpMethod.GET, "/api/conversas/nao-lidas", tokenDora, null, 200).get("total").asInt());

        // quem não participa não vê nem escreve
        chamar(HttpMethod.GET, "/api/conversas/" + cid, tokenFabi, null, 403);
        chamar(HttpMethod.GET, "/api/conversas/" + cid + "/mensagens", tokenFabi, null, 403);
        chamar(HttpMethod.POST, "/api/conversas/" + cid + "/mensagens", tokenFabi, Map.of("texto", "oi"), 403);
        chamar(HttpMethod.GET, "/api/conversas/999999", tokenDora, null, 404);
        assertEquals(0, chamar(HttpMethod.GET, "/api/conversas", tokenFabi, null, 200).size());

        // abrir as mensagens marca as recebidas como lidas
        JsonNode msgs = chamar(HttpMethod.GET, "/api/conversas/" + cid + "/mensagens", tokenDora, null, 200);
        assertEquals(1, msgs.size());
        assertFalse(msgs.get(0).get("minha").asBoolean());
        long primeira = msgs.get(0).get("id").asLong();
        assertEquals(0, chamar(HttpMethod.GET, "/api/conversas/nao-lidas", tokenDora, null, 200).get("total").asInt());

        // resposta da Dora; mensagem vazia ou longa demais é recusada
        chamar(HttpMethod.POST, "/api/conversas/" + cid + "/mensagens", tokenDora, Map.of("texto", "   "), 400);
        chamar(HttpMethod.POST, "/api/conversas/" + cid + "/mensagens", tokenDora, Map.of("texto", "x".repeat(501)), 400);
        JsonNode resposta = chamar(HttpMethod.POST, "/api/conversas/" + cid + "/mensagens", tokenDora,
                Map.of("texto", "  É minha sim! Onde você está?  "), 201);
        assertEquals("É minha sim! Onde você está?", resposta.get("texto").asText());
        assertTrue(resposta.get("minha").asBoolean());

        // Enzo recebe só as mensagens novas (parâmetro "depois")
        JsonNode novas = chamar(HttpMethod.GET, "/api/conversas/" + cid + "/mensagens?depois=" + primeira, tokenEnzo, null, 200);
        assertEquals(1, novas.size());
        assertEquals("É minha sim! Onde você está?", novas.get(0).get("texto").asText());
        assertEquals(2, chamar(HttpMethod.GET, "/api/conversas/" + cid + "/mensagens", tokenEnzo, null, 200).size());
        assertFalse(chamar(HttpMethod.GET, "/api/conversas/" + cid, tokenEnzo, null, 200).get("ultimaMinha").asBoolean());

        // item devolvido: a conversa existente continua, mas ninguém novo consegue abrir outra
        chamar(HttpMethod.PATCH, "/api/publicacoes/" + pub + "/devolvido", tokenDora, null, 200);
        chamar(HttpMethod.POST, "/api/conversas/" + cid + "/mensagens", tokenEnzo, Map.of("texto", "Combinado!"), 201);
        chamar(HttpMethod.POST, "/api/conversas", tokenFabi, Map.of("publicacaoId", pub), 400);

        // excluir a publicação apaga a conversa e as mensagens
        chamar(HttpMethod.DELETE, "/api/publicacoes/" + pub, tokenDora, null, 204);
        chamar(HttpMethod.GET, "/api/conversas/" + cid, tokenEnzo, null, 404);
        assertEquals(0, chamar(HttpMethod.GET, "/api/conversas", tokenDora, null, 200).size());
    }

    @Test
    void recuperacaoDeSenhaPorCodigo() throws Exception {
        cadastrar("99999", "Bia");

        // RM inexistente responde igual (não revela cadastro)
        chamar(HttpMethod.POST, "/api/auth/esqueci-senha", null, Map.of("rm", "00000"), 200);
        chamar(HttpMethod.POST, "/api/auth/esqueci-senha", null, Map.of("rm", "99999"), 200);

        ArgumentCaptor<String> codigo = ArgumentCaptor.forClass(String.class);
        verify(email).enviarCodigoRecuperacao(any(Usuario.class), codigo.capture(), anyInt());

        chamar(HttpMethod.POST, "/api/auth/redefinir-senha", null,
                Map.of("rm", "99999", "codigo", "000000".equals(codigo.getValue()) ? "111111" : "000000", "novaSenha", "novaSenha1"), 400);
        chamar(HttpMethod.POST, "/api/auth/redefinir-senha", null,
                Map.of("rm", "99999", "codigo", codigo.getValue(), "novaSenha", "novaSenha1"), 200);

        chamar(HttpMethod.POST, "/api/auth/login", null, Map.of("rm", "99999", "senha", "segredo123"), 401);
        chamar(HttpMethod.POST, "/api/auth/login", null, Map.of("rm", "99999", "senha", "novaSenha1"), 200);
        // o código não pode ser reutilizado
        chamar(HttpMethod.POST, "/api/auth/redefinir-senha", null,
                Map.of("rm", "99999", "codigo", codigo.getValue(), "novaSenha", "outraSenha1"), 400);
    }
}
