FROM nginx:1.28-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY default.conf /etc/nginx/conf.d/default.conf
COPY html/ /usr/share/nginx/html/
COPY gate.sh /gate/gate.sh
RUN rm -f /usr/share/nginx/html/50x.html \
    && chmod 755 /gate/gate.sh

EXPOSE 80
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1/logo.svg
CMD ["sh", "/gate/gate.sh"]
