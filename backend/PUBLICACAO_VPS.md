# Publicação isolada — VPS ADV
Objetivo: expor somente a API acadêmica e manter os serviços existentes intactos.

## Antes de instalar
- Preferir VPS 1 (vps66042), se houver Docker e Nginx habilitados; caso contrário, adaptar ao ambiente autorizado.
- Confirmar capacidade, porta 18081 livre, política de firewall, disponibilidade de Docker e do subdomínio exclusivo. Não modificar bancos ou contêineres existentes.
- Criar um subdomínio específico, por exemplo estoque-gran.portalgiaweb.com.br, somente se disponível e autorizado. Não presumir que o DNS existe.
- Publicar os arquivos da pasta backend no GitHub existente e clonar o repositório em diretório exclusivo na VPS (ex.: /opt/projeto-integrador-fullstack).
- Se .gitignore não subir pela interface web, criar manualmente no GitHub; não adicionar arquivos data/ nem .env.

## Contêiner
No diretório backend do repositório:
```sh
docker build -t gran-estoque-api:1.1 .
docker volume create gran_estoque_data
docker run -d --name gran-estoque-api --restart unless-stopped --memory 256m --cpus 0.5 --security-opt no-new-privileges --cap-drop ALL -p 127.0.0.1:18081:3000 -v gran_estoque_data:/app/data gran-estoque-api:1.1
curl --fail http://127.0.0.1:18081/api/health
curl --fail http://127.0.0.1:18081/api/produtos
curl --fail http://127.0.0.1:18081/api/fornecedores
curl --fail http://127.0.0.1:18081/api/associacoes
```
Se o Docker não existir ou a porta estiver ocupada, parar e adaptar sem trocar serviços atuais.
Não expor porta 18081 diretamente na internet.

## Proxy reverso
Criar configuração exclusiva no Nginx para o subdomínio confirmado. Usar TLS com a configuração padrão do servidor e certificado válido. Exemplo do bloco location, dentro do vhost HTTPS dedicado:
```nginx
location /api/ {
    proxy_pass http://127.0.0.1:18081;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    client_max_body_size 2m;
}
location / {
    proxy_pass http://127.0.0.1:18081;
}
```
Validar com nginx -t antes de reload. Não reiniciar serviços existentes nem modificar a configuração de outros domínios.
Se usar VPS 2 com Traefik/Swarm, adaptar a publicação ao proxy existente com rede dedicada e regra Host. Não executar este bloco Nginx na VPS 2 sem revisar topologia.

## Evidência
A partir de outra rede, executar as três chamadas GET HTTPS públicas (produtos, fornecedores, associações). Confirmar status 200 e JSON válido; realizar validação adicional de criação, vínculo e exclusão com registros fictícios, e limpar os dados de teste.
Registrar URLs reais, respostas e horário de teste. Só então gerar PDF de até 5 MB para avaliação.
Não entregar URLs não verificadas.

## Remoção
Após avaliação e autorização, retirar apenas a configuração do subdomínio e parar/remover gran-estoque-api. Preservar ou descartar o volume acadêmico conforme decisão explícita. Não tocar nos serviços ADV.
