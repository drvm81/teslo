# Descrición

## Correr en dev

se puede crear una AD local en:
```docker run -it --rm \
  --name samba-ad-dc \
  --hostname dc01 \
  --domainname ITAUCHILE.CL \
  --cap-add=SYS_ADMIN \
  -p 53:53/tcp -p 53:53/udp \
  -p 88:88/tcp -p 88:88/udp \
  -p 135:135/tcp \
  -p 139:139/tcp \
  -p 389:389/tcp -p 389:389/udp \
  -p 8445:445/tcp \
  -p 464:464/tcp -p 464:464/udp \
  -p 636:636/tcp \
  -p 1024-1044:1024-1044/tcp \
  -p 3268:3268/tcp \
  -p 3269:3269/tcp \
  -e ADMIN_PASSWORD="Tu_Contraseña_Segura" \
  linuxcrafts/samba-ad-dc```

1. Clonar el repositorio
2. Crear una copia del archivo `.env.template` y renombrarlo a `.env` y cambiar las varibles
3. Instalar dependencias `npm install`
4. Levantar la Base de datos `docker compose up -d`
5. Correr las migraciones de Prisma `npx prisma migrate dev --name init`
6. Ejecutar seed `npm run seed`
7. Correr el proyecto `npm run dev`


